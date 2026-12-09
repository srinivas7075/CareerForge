import { z } from "zod/v4";

export const nodeResourceSchema = z.object({
  title: z.string(),
  url: z.string(),
  type: z.string().optional(),
});

export const nodeMetadataSchema = z.object({
  market_demand_score: z.number().min(0).max(1).optional(),
  salary_impact: z.string().optional(),
  difficulty: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const roadmapNodeSchema = z.object({
  id: z.string(),
  type: z.enum(["skill", "role", "project", "certification", "milestone"]),
  title: z.string().min(1),
  description: z.string(),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  estimated_time: z.string(),
  resources: z.array(nodeResourceSchema).default([]),
  status: z.enum(["not_started", "in_progress", "completed"]).default("not_started"),
  metadata: nodeMetadataSchema.optional(),
});

export const roadmapEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  relationship: z.enum(["prerequisite", "recommended", "parallel", "specialization"]),
  label: z.string().optional(),
});

export const roadmapMetadataSchema = z.object({
  estimated_duration: z.string(),
  difficulty: z.string(),
  ai_generated: z.boolean().default(true),
  research_sources: z.array(z.string()).default([]),
  generated_at: z.string().default(() => new Date().toISOString()),
});

export const roadmapDataSchema = z.object({
  roadmap_id: z.string(),
  title: z.string().min(1),
  description: z.string(),
  nodes: z.array(roadmapNodeSchema).min(1),
  edges: z.array(roadmapEdgeSchema),
  metadata: roadmapMetadataSchema,
});

/**
 * Validate that all edge source/target reference existing node IDs.
 * Returns the validated data or throws with details.
 */
export function validateRoadmap(data: unknown) {
  const parsed = roadmapDataSchema.parse(data);

  const nodeIds = new Set(parsed.nodes.map((n) => n.id));
  const invalidEdges = parsed.edges.filter(
    (e) => !nodeIds.has(e.source) || !nodeIds.has(e.target)
  );

  if (invalidEdges.length > 0) {
    const details = invalidEdges
      .map((e) => `Edge ${e.id}: ${e.source} → ${e.target}`)
      .join(", ");
    throw new Error(`Edges reference non-existent nodes: ${details}`);
  }

  // Deduplicate nodes by ID
  const seen = new Set<string>();
  parsed.nodes = parsed.nodes.filter((n) => {
    if (seen.has(n.id)) return false;
    seen.add(n.id);
    return true;
  });

  return parsed;
}

/**
 * Try to extract JSON from LLM response that might contain markdown fences.
 */
export function extractJSON(text: string): string {
  // Try to find JSON in markdown code fences
  const fenceMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fenceMatch) return fenceMatch[1].trim();

  // Try to find a JSON object directly
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];

  return text.trim();
}
