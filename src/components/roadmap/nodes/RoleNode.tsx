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

function RoleNodeComponent({ data }: NodeProps) {
  const node = data as unknown as RoadmapNode;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative min-w-[240px] max-w-[280px] p-4"
    >
      <Handle type="target" position={Position.Top} className="!bg-accent !border-bg-surface !w-2 !h-2" />

      {/* Hexagonal shape via clip-path */}
      <div
        className="border-2 border-accent/40 bg-node-role p-4 shadow-md transition-all hover:border-accent/70 hover:shadow-lg"
        style={{ clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" }}
      >
        <div className="flex flex-col items-center text-center px-4">
          <div className="flex items-center gap-2">
            <span className="text-accent text-xs">⬡</span>
            <h3 className="text-sm font-semibold text-accent">{node.title}</h3>
            <div className={`h-2 w-2 rounded-full ${statusDots[node.status]}`} />
          </div>
          <p className="mt-1 text-[10px] text-text-muted line-clamp-1">
            {node.level}
          </p>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-accent !border-bg-surface !w-2 !h-2" />
    </motion.div>
  );
}

export const RoleNode = memo(RoleNodeComponent);
