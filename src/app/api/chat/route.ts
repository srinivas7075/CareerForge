import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db/connection";
import { Roadmap } from "@/lib/db/models/Roadmap";
import { ChatHistory } from "@/lib/db/models/ChatHistory";
import { chatCompletionStream } from "@/lib/ai/client";
import { getEditSystemPrompt, summarizeRoadmap } from "@/lib/ai/prompts/roadmap-edit";

const ANON_USER_ID = "anonymous";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id || ANON_USER_ID;

    const { message, roadmapId } = await req.json();
    if (!message || typeof message !== "string") {
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    await connectDB();

    // Load roadmap context if available
    let systemPrompt = "You are a career advisor chatbot. Help users explore career paths and generate roadmaps. If the user describes a career they want to explore, suggest they generate a roadmap.";

    if (roadmapId) {
      const roadmap = await Roadmap.findOne({
        _id: roadmapId,
        userId,
      });

      if (roadmap) {
        const summary = summarizeRoadmap({
          title: roadmap.title,
          nodes: roadmap.nodes as Array<{
            id: string;
            title: string;
            type: string;
            status: string;
            level: string;
          }>,
          edges: roadmap.edges as Array<{
            id: string;
            source: string;
            target: string;
            relationship: string;
          }>,
        });
        systemPrompt = getEditSystemPrompt(summary);
      }
    }

    // Load recent chat history
    let recentMessages: Array<{ role: string; content: string }> = [];
    if (roadmapId) {
      const history = await ChatHistory.findOne({
        userId,
        roadmapId,
      });
      if (history?.messages) {
        recentMessages = history.messages
          .slice(-10)
          .map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          }));
      }
    }

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...recentMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: message },
    ];

    // Stream response
    const stream = await chatCompletionStream(messages);

    const encoder = new TextEncoder();
    let fullResponse = "";

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || "";
            if (content) {
              fullResponse += content;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ content })}\n\n`)
              );
            }
          }

          // Save to chat history
          if (roadmapId) {
            await ChatHistory.findOneAndUpdate(
              { userId, roadmapId },
              {
                $push: {
                  messages: {
                    $each: [
                      { role: "user", content: message, timestamp: new Date() },
                      { role: "assistant", content: fullResponse, timestamp: new Date() },
                    ],
                  },
                },
              },
              { upsert: true }
            );
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(JSON.stringify({ error: "Chat failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
