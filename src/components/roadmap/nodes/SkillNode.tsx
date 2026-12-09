"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import type { RoadmapNode } from "@/types/roadmap";

const levelColors: Record<string, string> = {
  beginner: "bg-accent-success/20 text-accent-success",
  intermediate: "bg-accent-warn/20 text-accent-warn",
  advanced: "bg-accent-error/20 text-accent-error",
};

const statusDots: Record<string, string> = {
  not_started: "bg-status-not-started",
  in_progress: "bg-status-in-progress",
  completed: "bg-status-completed",
};

function SkillNodeComponent({ data }: NodeProps) {
  const node = data as unknown as RoadmapNode;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative min-w-[240px] max-w-[280px] rounded-xl border border-border-default bg-node-skill p-4 shadow-md transition-all hover:border-border-focus hover:shadow-lg"
    >
      <Handle type="target" position={Position.Top} className="!bg-accent !border-bg-surface !w-2 !h-2" />

      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-text-primary leading-tight">
          {node.title}
        </h3>
        <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDots[node.status]} mt-1`} />
      </div>

      <p className="mt-1.5 text-xs text-text-muted line-clamp-2">
        {node.description}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${levelColors[node.level]}`}>
          {node.level}
        </span>
        {node.estimated_time && (
          <span className="text-[10px] text-text-muted">
            ⏱ {node.estimated_time}
          </span>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-accent !border-bg-surface !w-2 !h-2" />
    </motion.div>
  );
}

export const SkillNode = memo(SkillNodeComponent);
