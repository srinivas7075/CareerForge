import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { searchMemory, getMemorySummary, clearCareerMemory } from "@/lib/memory/memori-client";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const career = searchParams.get("career");
  const query = searchParams.get("query");

  if (!career) {
    return NextResponse.json({ error: "career required" }, { status: 400 });
  }

  try {
    if (query) {
      const results = await searchMemory(career, session.user.id, query, 10);
      return NextResponse.json({ results });
    }

    const summary = await getMemorySummary(career, session.user.id);
    return NextResponse.json({ summary });
  } catch {
    return NextResponse.json({ summary: "", results: [] });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { career } = await req.json();

  if (!career) {
    return NextResponse.json({ error: "career required" }, { status: 400 });
  }

  await clearCareerMemory(career, session.user.id);
  return NextResponse.json({ success: true });
}
