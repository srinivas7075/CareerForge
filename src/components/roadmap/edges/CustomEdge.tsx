"use client";

import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from "@xyflow/react";

function CustomEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  style = {},
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16,
  });

  const edgeData = data as { relationship?: string; label?: string } | undefined;
  const relationship = edgeData?.relationship || "prerequisite";

  const edgeStyles: Record<string, React.CSSProperties> = {
    prerequisite: { stroke: "#555555", strokeWidth: 1.5, opacity: 0.6 },
    recommended: {
      stroke: "#c8b89a",
      strokeWidth: 1.5,
      strokeDasharray: "6 4",
      opacity: 0.5,
    },
    parallel: { stroke: "#4a5568", strokeWidth: 1, opacity: 0.4 },
    specialization: {
      stroke: "#6b8f71",
      strokeWidth: 2,
      opacity: 0.6,
    },
  };

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{ ...edgeStyles[relationship], ...style }}
      />
      {edgeData?.label && (
        <EdgeLabelRenderer>
          <div
            className="absolute rounded bg-bg-surface px-1.5 py-0.5 text-[9px] text-text-muted border border-border-default"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: "all",
            }}
          >
            {edgeData.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const CustomEdge = memo(CustomEdgeComponent);
