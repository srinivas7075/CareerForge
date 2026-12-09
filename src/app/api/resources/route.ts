import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db/connection";
import { Resource } from "@/lib/db/models/Resource";
import { Roadmap } from "@/lib/db/models/Roadmap";
import { chatCompletion } from "@/lib/ai/client";
import { getResourcesSystemPrompt, getResourcesUserPrompt } from "@/lib/ai/prompts/resources-gen";
import { extractJSON } from "@/lib/ai/validate";

const ANON_USER_ID = "anonymous";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id || ANON_USER_ID;

  const { searchParams } = new URL(req.url);
  const roadmapId = searchParams.get("roadmapId");

  if (!roadmapId) {
    return NextResponse.json({ error: "roadmapId required" }, { status: 400 });
  }

  await connectDB();

  const resource = await Resource.findOne({
    userId,
    roadmapId,
  });

  if (resource) {
    return NextResponse.json(resource);
  }

  return NextResponse.json({ categories: null }, { status: 404 });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = session?.user?.id || ANON_USER_ID;

  const { roadmapId } = await req.json();

  if (!roadmapId) {
    return NextResponse.json({ error: "roadmapId required" }, { status: 400 });
  }

  await connectDB();

  // Check for existing cached resources
  const existing = await Resource.findOne({
    userId,
    roadmapId,
  });

  if (existing) {
    return NextResponse.json(existing);
  }

  // Get the roadmap to extract skills
  const roadmap = await Roadmap.findOne({
    _id: roadmapId,
    userId,
  });

  if (!roadmap) {
    return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
  }

  const skills = roadmap.nodes
    .filter((n: { type: string }) => n.type === "skill")
    .map((n: { title: string }) => n.title);

  const researchContext = roadmap.metadata?.research_sources?.join("\n") || "";

  try {
    const completion = await chatCompletion(
      [
        { role: "system", content: getResourcesSystemPrompt() },
        {
          role: "user",
          content: getResourcesUserPrompt(
            roadmap.career || roadmap.title,
            skills,
            researchContext
          ),
        },
      ],
      { temperature: 0.6, max_tokens: 6144 }
    );

    const raw =
      "choices" in completion
        ? completion.choices[0]?.message?.content || "{}"
        : "{}";
    const parsed = JSON.parse(extractJSON(raw));

    const resource = await Resource.create({
      userId,
      roadmapId,
      career: roadmap.career || roadmap.title,
      categories: parsed,
      generatedAt: new Date(),
    });

    return NextResponse.json(resource);
  } catch (error) {
    console.error("Resource generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate resources" },
      { status: 500 }
    );
  }
}
