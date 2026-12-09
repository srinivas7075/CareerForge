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

function MilestoneNodeComponent({ data }: NodeProps) {
  const node = data as unknown as RoadmapNode;

  return (
    <motion.div
      initial={{ opacity: 0, rotate: -10 }}
      animate={{ opacity: 1, rotate: 0 }}
      className="group relative"
    >
      <Handle type="target" position={Position.Top} className="!bg-accent !border-bg-surface !w-2 !h-2" />

      {/* Diamond shape */}
      <div
        className="flex h-[120px] w-[120px] items-center justify-center border-2 border-accent/50 bg-node-milestone shadow-md transition-all hover:border-accent hover:shadow-lg"
        style={{ transform: "rotate(45deg)" }}
      >
        <div className="flex flex-col items-center gap-1" style={{ transform: "rotate(-45deg)" }}>
          <span className="text-lg">◆</span>
          <h3 className="text-xs font-semibold text-accent text-center leading-tight max-w-[90px]">
            {node.title}
          </h3>
          <div className={`h-2 w-2 rounded-full ${statusDots[node.status]}`} />
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-accent !border-bg-surface !w-2 !h-2" />
    </motion.div>
  );
}

export const MilestoneNode = memo(MilestoneNodeComponent);
