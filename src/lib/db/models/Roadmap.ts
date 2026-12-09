import mongoose, { Schema, type Document } from "mongoose";

const NodeResourceSchema = new Schema(
  {
    title: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String },
  },
  { _id: false }
);

const NodeMetadataSchema = new Schema(
  {
    market_demand_score: { type: Number },
    salary_impact: { type: String },
    difficulty: { type: String },
    tags: [{ type: String }],
  },
  { _id: false }
);

const RoadmapNodeSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["skill", "role", "project", "certification", "milestone"],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    estimated_time: { type: String, default: "" },
    resources: { type: [NodeResourceSchema], default: [] },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
    metadata: { type: NodeMetadataSchema },
  },
  { _id: false }
);

const RoadmapEdgeSchema = new Schema(
  {
    id: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    relationship: {
      type: String,
      enum: ["prerequisite", "recommended", "parallel", "specialization"],
      required: true,
    },
    label: { type: String },
  },
  { _id: false }
);

const RoadmapMetadataSchema = new Schema(
  {
    estimated_duration: { type: String },
    difficulty: { type: String },
    ai_generated: { type: Boolean, default: true },
    research_sources: [{ type: String }],
    generated_at: { type: Date, default: Date.now },
  },
  { _id: false }
);

export interface IRoadmap extends Document {
  userId: mongoose.Types.ObjectId;
  roadmapId: string;
  title: string;
  description: string;
  nodes: typeof RoadmapNodeSchema[];
  edges: typeof RoadmapEdgeSchema[];
  metadata: typeof RoadmapMetadataSchema;
  createdAt: Date;
  updatedAt: Date;
}

const RoadmapSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    roadmapId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    nodes: { type: [RoadmapNodeSchema], default: [] },
    edges: { type: [RoadmapEdgeSchema], default: [] },
    metadata: { type: RoadmapMetadataSchema, default: {} },
  },
  { timestamps: true }
);

RoadmapSchema.index({ userId: 1, roadmapId: 1 }, { unique: true });

export const Roadmap =
  mongoose.models.Roadmap || mongoose.model<IRoadmap>("Roadmap", RoadmapSchema);
