import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import { CareerStats } from "@/lib/db/models/CareerStats";
import { chatCompletion } from "@/lib/ai/client";
import { getStatsSystemPrompt, getStatsUserPrompt } from "@/lib/ai/prompts/stats-reason";
import { conductResearch } from "@/lib/research/researcher";
import { scrapeJobPlatforms } from "@/lib/scraper/aggregator";
import { extractJSON } from "@/lib/ai/validate";

export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const career = searchParams.get("career");

  if (!career) {
    return NextResponse.json({ error: "career query param required" }, { status: 400 });
  }

  await connectDB();

  const stats = await CareerStats.findOne({
    career: career.toLowerCase(),
  });

  if (stats) {
    return NextResponse.json(stats);
  }

  return NextResponse.json({ stats: null }, { status: 404 });
}

export async function POST(req: NextRequest) {
  const { career } = await req.json();

  if (!career || typeof career !== "string") {
    return NextResponse.json({ error: "career field required" }, { status: 400 });
  }

  await connectDB();

  // Check for fresh cached stats (less than 7 days old)
  const existing = await CareerStats.findOne({
    career: career.toLowerCase(),
    scrapedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  });

  if (existing) {
    return NextResponse.json(existing);
  }

  try {
    // Conduct research and scrape in parallel
    const [research, scrapedData] = await Promise.all([
      conductResearch(career),
      scrapeJobPlatforms(career).catch(() => ""),
    ]);

    const completion = await chatCompletion(
      [
        { role: "system", content: getStatsSystemPrompt() },
        {
          role: "user",
          content: getStatsUserPrompt(career, research.contextDocument, scrapedData),
        },
      ],
      { temperature: 0.5, max_tokens: 6144 }
    );

    const raw =
      "choices" in completion
        ? completion.choices[0]?.message?.content || "{}"
        : "{}";
    const parsed = JSON.parse(extractJSON(raw));

    const stats = await CareerStats.findOneAndUpdate(
      { career: career.toLowerCase() },
      {
        ...parsed,
        career: career.toLowerCase(),
        sources: research.sources.slice(0, 20),
        scrapedAt: new Date(),
        nextRefreshAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Intelligence generation failed:", error);
    return NextResponse.json(
      { error: "Failed to generate career intelligence" },
      { status: 500 }
    );
  }
}
