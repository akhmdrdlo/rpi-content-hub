import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../../brand";
import { GirihPattern } from "../../components/ornaments";

export const LanternGlow: React.FC = () => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 22) * 3.5;
  const pulse = interpolate(Math.sin(frame / 14), [-1, 1], [0.24, 0.44]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #07291D 0%, ${C.tealDeep} 60%, ${C.navy} 100%)` }}>
      <GirihPattern opacity={0.07} size={100} />
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
        <defs>
          <radialGradient id="fanousGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.amber} stopOpacity={pulse} />
            <stop offset="100%" stopColor={C.amber} stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(760 0) rotate(${sway} 0 0)`}>
          <circle cx="0" cy="640" r="340" fill="url(#fanousGlow)" />
          <line x1="0" y1="0" x2="0" y2="430" stroke={C.gold} strokeWidth="3" />
          {/* Dome top */}
          <path d="M -42 500 Q 0 420 42 500 Z" fill={C.gold} />
          {/* Lantern body */}
          <polygon points="-58,500 58,500 44,680 -44,680" fill="rgba(242,167,43,0.22)" stroke={C.gold} strokeWidth="4" />
          <line x1="0" y1="500" x2="0" y2="680" stroke={C.gold} strokeWidth="2.5" />
          <ellipse cx="0" cy="590" rx="18" ry="30" fill={C.amber} opacity="0.85" />
          {/* Base */}
          <polygon points="-44,680 44,680 24,724 -24,724" fill={C.gold} />
          <circle cx="0" cy="744" r="6" fill={C.gold} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
