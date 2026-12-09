import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db/connection";
import { Roadmap } from "@/lib/db/models/Roadmap";
import { conductResearch } from "@/lib/research/researcher";
import { chatCompletion } from "@/lib/ai/client";
import { getRoadmapSystemPrompt, getRoadmapUserPrompt } from "@/lib/ai/prompts/roadmap-system";
import { validateRoadmap, extractJSON } from "@/lib/ai/validate";

export const maxDuration = 60;

const ANON_USER_ID = "anonymous";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id || ANON_USER_ID;

    const { career } = await req.json();
    if (!career || typeof career !== "string") {
      return NextResponse.json({ error: "Career field is required" }, { status: 400 });
    }

    const sanitizedCareer = career.trim().slice(0, 100);

    // Step 1: Research
    const research = await conductResearch(sanitizedCareer);

    // Step 2: Generate roadmap via LLM
    const messages = [
      { role: "system" as const, content: getRoadmapSystemPrompt() },
      { role: "user" as const, content: getRoadmapUserPrompt(sanitizedCareer, research.contextDocument) },
    ];

    const response = await chatCompletion(messages, {
      temperature: 0.5,
      max_tokens: 8192,
    });

    const rawContent =
      "choices" in response ? response.choices[0]?.message?.content || "" : "";
    const jsonStr = extractJSON(rawContent);

    let roadmapData;
    try {
      roadmapData = validateRoadmap(JSON.parse(jsonStr));
    } catch (validationError) {
      // Self-correction: ask LLM to fix the JSON
      const retryMessages = [
        ...messages,
        { role: "assistant" as const, content: rawContent },
        {
          role: "user" as const,
          content: `The JSON you generated has validation errors: ${validationError instanceof Error ? validationError.message : "Invalid JSON"}. Please fix the errors and output only valid JSON matching the schema.`,
        },
      ];

      const retryResponse = await chatCompletion(retryMessages, {
        temperature: 0.3,
        max_tokens: 8192,
      });

      const retryContent =
        "choices" in retryResponse ? retryResponse.choices[0]?.message?.content || "" : "";
      const retryJson = extractJSON(retryContent);
      roadmapData = validateRoadmap(JSON.parse(retryJson));
    }

    // Add research sources to metadata
    roadmapData.metadata.research_sources = research.sources.slice(0, 20);
    roadmapData.metadata.generated_at = new Date().toISOString();

    // Step 3: Save to MongoDB (graceful — returns roadmap even if DB is down)
    let dbId = roadmapData.roadmap_id;
    try {
      await connectDB();

      const roadmapDoc = await Roadmap.findOneAndUpdate(
        { userId, roadmapId: roadmapData.roadmap_id },
        {
          userId,
          roadmapId: roadmapData.roadmap_id,
          title: roadmapData.title,
          description: roadmapData.description,
          nodes: roadmapData.nodes,
          edges: roadmapData.edges,
          metadata: roadmapData.metadata,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      dbId = roadmapDoc._id.toString();
    } catch (dbError) {
      console.warn("MongoDB save failed (roadmap still returned):", dbError);
    }

    return NextResponse.json({
      roadmap: roadmapData,
      _id: dbId,
    });
  } catch (error) {
    console.error("Roadmap generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate roadmap" },
      { status: 500 }
    );
  }
}
