import React from "react";

export const HatchFill: React.FC<{
  id: string;
  color: string;
  spacing?: number;
  angle?: number;
  strokeWidth?: number;
}> = ({ id, color, spacing = 3.5, angle = 45, strokeWidth = 0.7 }) => (
  <pattern id={id} width={spacing} height={spacing} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
    <line x1="0" y1="0" x2="0" y2={spacing} stroke={color} strokeWidth={strokeWidth} />
  </pattern>
);
