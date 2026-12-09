export type NodeType = "skill" | "role" | "project" | "certification" | "milestone";
export type NodeLevel = "beginner" | "intermediate" | "advanced";
export type NodeStatus = "not_started" | "in_progress" | "completed";
export type EdgeRelationship = "prerequisite" | "recommended" | "parallel" | "specialization";

export interface NodeResource {
  title: string;
  url: string;
  type?: string;
}

export interface NodeMetadata {
  market_demand_score?: number;
  salary_impact?: string;
  difficulty?: string;
  tags?: string[];
}

export interface RoadmapNode {
  id: string;
  type: NodeType;
  title: string;
  description: string;
  level: NodeLevel;
  estimated_time: string;
  resources: NodeResource[];
  status: NodeStatus;
  metadata?: NodeMetadata;
}

export interface RoadmapEdge {
  id: string;
  source: string;
  target: string;
  relationship: EdgeRelationship;
  label?: string;
}

export interface RoadmapMetadata {
  estimated_duration: string;
  difficulty: string;
  ai_generated: boolean;
  research_sources: string[];
  generated_at: string;
}

export interface RoadmapData {
  roadmap_id: string;
  title: string;
  description: string;
  nodes: RoadmapNode[];
  edges: RoadmapEdge[];
  metadata: RoadmapMetadata;
}

// Edit actions from chat
export type EditActionType = "add_node" | "remove_node" | "edit_node" | "add_edge" | "remove_edge";

export interface EditAction {
  type: EditActionType;
  payload: Record<string, unknown>;
}
