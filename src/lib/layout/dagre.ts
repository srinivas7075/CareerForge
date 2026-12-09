import dagre from "dagre";
import type { RoadmapNode, RoadmapEdge } from "@/types/roadmap";

interface LayoutConfig {
  direction?: "TB" | "LR";
  nodeWidth?: number;
  nodeHeight?: number;
  rankSep?: number;
  nodeSep?: number;
}

export interface LayoutNode {
  id: string;
  position: { x: number; y: number };
  data: RoadmapNode;
  type: string;
}

export interface LayoutEdge {
  id: string;
  source: string;
  target: string;
  data: RoadmapEdge;
  type: string;
  animated: boolean;
  label?: string;
}

const NODE_TYPE_MAP: Record<string, string> = {
  skill: "skillNode",
  role: "roleNode",
  project: "projectNode",
  certification: "certNode",
  milestone: "milestoneNode",
};

export function computeLayout(
  nodes: RoadmapNode[],
  edges: RoadmapEdge[],
  config: LayoutConfig = {}
): { nodes: LayoutNode[]; edges: LayoutEdge[] } {
  const {
    direction = "TB",
    nodeWidth = 280,
    nodeHeight = 120,
    rankSep = 80,
    nodeSep = 50,
  } = config;

  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction,
    ranksep: rankSep,
    nodesep: nodeSep,
    marginx: 40,
    marginy: 40,
  });

  // Add nodes
  nodes.forEach((node) => {
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  // Add edges
  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  // Compute layout
  dagre.layout(g);

  // Map back to React Flow format
  const layoutNodes: LayoutNode[] = nodes.map((node) => {
    const dagreNode = g.node(node.id);
    return {
      id: node.id,
      position: {
        x: dagreNode.x - nodeWidth / 2,
        y: dagreNode.y - nodeHeight / 2,
      },
      data: node,
      type: NODE_TYPE_MAP[node.type] || "skillNode",
    };
  });

  const layoutEdges: LayoutEdge[] = edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: edge,
    type: "custom",
    animated: edge.relationship === "recommended",
    label: edge.label,
  }));

  return { nodes: layoutNodes, edges: layoutEdges };
}
