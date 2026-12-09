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

function CertNodeComponent({ data }: NodeProps) {
  const node = data as unknown as RoadmapNode;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative min-w-[220px] max-w-[260px] rounded-xl border border-accent-success/40 bg-node-cert p-4 shadow-md transition-all hover:border-accent-success/70 hover:shadow-lg"
    >
      <Handle type="target" position={Position.Top} className="!bg-accent-success !border-bg-surface !w-2 !h-2" />

      {/* Badge icon */}
      <div className="absolute -top-2.5 -right-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-accent-success/60 bg-bg-surface text-[10px]">
        🏆
      </div>

      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-text-primary leading-tight pr-4">
          {node.title}
        </h3>
        <div className={`h-2.5 w-2.5 shrink-0 rounded-full ${statusDots[node.status]} mt-1`} />
      </div>

      <p className="mt-1.5 text-xs text-text-muted line-clamp-2">
        {node.description}
      </p>

      <div className="mt-3">
        <span className="rounded-full bg-accent-success/20 px-2 py-0.5 text-[10px] font-medium text-accent-success">
          certification
        </span>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-accent-success !border-bg-surface !w-2 !h-2" />
    </motion.div>
  );
}

export const CertNode = memo(CertNodeComponent);
