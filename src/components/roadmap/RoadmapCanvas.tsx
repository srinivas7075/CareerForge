"use client";

import { useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { SkillNode } from "./nodes/SkillNode";
import { RoleNode } from "./nodes/RoleNode";
import { ProjectNode } from "./nodes/ProjectNode";
import { CertNode } from "./nodes/CertNode";
import { MilestoneNode } from "./nodes/MilestoneNode";
import { CustomEdge } from "./edges/CustomEdge";
import { computeLayout } from "@/lib/layout/dagre";
import type { RoadmapData, RoadmapNode as RoadmapNodeType } from "@/types/roadmap";

const nodeTypes = {
  skillNode: SkillNode,
  roleNode: RoleNode,
  projectNode: ProjectNode,
  certNode: CertNode,
  milestoneNode: MilestoneNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

interface RoadmapCanvasProps {
  roadmap: RoadmapData | null;
  onNodeClick?: (node: RoadmapNodeType) => void;
}

export function RoadmapCanvas({ roadmap, onNodeClick }: RoadmapCanvasProps) {
  const { layoutNodes, layoutEdges } = useMemo(() => {
    if (!roadmap || !roadmap.nodes.length) {
      return { layoutNodes: [], layoutEdges: [] };
    }
    const layout = computeLayout(roadmap.nodes, roadmap.edges);
    return {
      layoutNodes: layout.nodes as unknown as Node[],
      layoutEdges: layout.edges as unknown as Edge[],
    };
  }, [roadmap]);

  const [nodes, setNodes, onNodesChange] = useNodesState(layoutNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layoutEdges);

  useEffect(() => {
    setNodes(layoutNodes);
    setEdges(layoutEdges);
  }, [layoutNodes, layoutEdges, setNodes, setEdges]);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (onNodeClick && roadmap) {
        const roadmapNode = roadmap.nodes.find((n) => n.id === node.id);
        if (roadmapNode) onNodeClick(roadmapNode);
      }
    },
    [onNodeClick, roadmap]
  );

  if (!roadmap) {
    return (
      <div className="h-full w-full bg-bg-primary relative">
        {/* Subtle dot grid background matching the graph style */}
        <svg className="absolute inset-0 w-full h-full opacity-30">
          <pattern id="emptyDots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#2e2e2e" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#emptyDots)" />
        </svg>
      </div>
    );
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={handleNodeClick}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      minZoom={0.3}
      maxZoom={1.5}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2e2e2e" />
      <Controls />
      <MiniMap
        nodeStrokeWidth={3}
        pannable
        zoomable
        style={{ background: "#242424" }}
      />
    </ReactFlow>
  );
}
