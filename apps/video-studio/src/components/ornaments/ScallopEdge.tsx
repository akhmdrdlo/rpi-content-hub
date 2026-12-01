import React, { useId } from "react";
import { C } from "../../brand";

export const ScallopEdge: React.FC<{
  height?: number;
  fillColor?: string;
  goldColor?: string;
  side?: "left" | "right";
  style?: React.CSSProperties;
}> = ({ height = 1920, fillColor = C.tealDeep, goldColor = C.gold, side = "right", style }) => {
  const id = useId();
  return (
    <svg
      width={36}
      height={height}
      style={{
        pointerEvents: "none",
        transform: side === "left" ? "scaleX(-1)" : undefined,
        ...style,
      }}
    >
      <defs>
        <pattern id={id} width="36" height="72" patternUnits="userSpaceOnUse">
          <path d="M36 0H24A44 44 0 0 0 24 72H36Z" fill={fillColor} />
          <path d="M24 0A44 44 0 0 0 24 72" stroke={goldColor} strokeWidth="2" fill="none" />
          <path d="M32 12A32 32 0 0 0 32 60" stroke={goldColor} strokeOpacity="0.5" strokeWidth="1.2" fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};
