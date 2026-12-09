import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db/connection";
import { Roadmap } from "@/lib/db/models/Roadmap";

const ANON_USER_ID = "anonymous";

// GET — list all roadmaps for user, or get one by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userId = session?.user?.id || ANON_USER_ID;

    await connectDB();
    const { id } = await params;

    if (id === "list") {
      const roadmaps = await Roadmap.find({ userId })
        .select("roadmapId title description metadata.estimated_duration createdAt")
        .sort({ updatedAt: -1 });
      return NextResponse.json({ roadmaps });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      userId,
    });

    if (!roadmap) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    return NextResponse.json({ roadmap });
  } catch (error) {
    console.error("Roadmap fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch roadmap" }, { status: 500 });
  }
}

// PUT — update a roadmap (node statuses, edits from chat)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userId = session?.user?.id || ANON_USER_ID;

    const { id } = await params;
    const updates = await req.json();

    await connectDB();

    const roadmap = await Roadmap.findOneAndUpdate(
      { _id: id, userId },
      { $set: updates },
      { new: true }
    );

    if (!roadmap) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    return NextResponse.json({ roadmap });
  } catch (error) {
    console.error("Roadmap update error:", error);
    return NextResponse.json({ error: "Failed to update roadmap" }, { status: 500 });
  }
}

// DELETE
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userId = session?.user?.id || ANON_USER_ID;

    const { id } = await params;
    await connectDB();

    const result = await Roadmap.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!result) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Roadmap deleted" });
  } catch (error) {
    console.error("Roadmap delete error:", error);
    return NextResponse.json({ error: "Failed to delete roadmap" }, { status: 500 });
  }
}
