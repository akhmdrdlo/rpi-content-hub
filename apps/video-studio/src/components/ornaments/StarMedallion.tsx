import React from "react";
import { C } from "../../brand";

export const StarMedallion: React.FC<{
  size?: number;
  drop?: number;
  color?: string;
  innerStroke?: string;
  style?: React.CSSProperties;
}> = ({ size = 64, drop = 110, color = C.gold, innerStroke = "rgba(255,255,255,0.75)", style }) => {
  const r = size / 2;
  const h = drop + size + 12;
  return (
    <svg
      width={size}
      height={h}
      viewBox={`${-r} 0 ${size} ${h}`}
      fill="none"
      stroke={color}
      style={{ pointerEvents: "none", ...style }}
    >
      <line x1="0" y1="0" x2="0" y2={drop} strokeWidth="1.5" />
      <g transform={`translate(0 ${drop + r})`}>
        <rect x={-r * 0.68} y={-r * 0.68} width={r * 1.36} height={r * 1.36} fill={color} stroke="none" />
        <rect x={-r * 0.68} y={-r * 0.68} width={r * 1.36} height={r * 1.36} fill={color} stroke="none" transform="rotate(45)" />
        <rect x={-r * 0.42} y={-r * 0.42} width={r * 0.84} height={r * 0.84} stroke={innerStroke} strokeWidth="1.2" />
        <rect x={-r * 0.42} y={-r * 0.42} width={r * 0.84} height={r * 0.84} stroke={innerStroke} strokeWidth="1.2" transform="rotate(45)" />
        <circle r={r * 0.16} fill={color} stroke={innerStroke} strokeWidth="1.2" />
      </g>
      <circle cx="0" cy={drop + size + 6} r="3" fill={color} stroke="none" />
    </svg>
  );
};
