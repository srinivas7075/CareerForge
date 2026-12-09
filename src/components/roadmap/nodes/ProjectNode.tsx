"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import type { RoadmapNode } from "@/types/roadmap";

const statusDots: Record<string, string> = {
  not_started: "bg-status-not-started",
  in_progress: "bg-status-in-progress",
  completed: "bg-status-completed",
};

function ProjectNodeComponent({ data }: NodeProps) {
  const node = data as unknown as RoadmapNode;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative min-w-[240px] max-w-[280px] rounded-xl border-2 border-dashed border-accent-soft bg-node-project p-4 shadow-md transition-all hover:border-accent hover:shadow-lg"
    >
      <Handle type="target" position={Position.Top} className="!bg-accent-soft !border-bg-surface !w-2 !h-2" />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-accent-soft text-xs">⚒</span>
          <h3 className="text-sm font-medium text-text-primary leading-tight">
            {node.title}
          </h3>
        </div>
        <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDots[node.status]} mt-1`} />
      </div>

      <p className="mt-1.5 text-xs text-text-muted line-clamp-2">
        {node.description}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <span className="rounded-full bg-accent-soft/20 px-2 py-0.5 text-[10px] font-medium text-accent-soft">
          project
        </span>
        {node.estimated_time && (
          <span className="text-[10px] text-text-muted">⏱ {node.estimated_time}</span>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-accent-soft !border-bg-surface !w-2 !h-2" />
    </motion.div>
  );
}

export const ProjectNode = memo(ProjectNodeComponent);
