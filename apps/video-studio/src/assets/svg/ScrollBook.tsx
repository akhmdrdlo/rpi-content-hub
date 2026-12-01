import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../../brand";
import { GirihPattern } from "../../components/ornaments";

export const ScrollBook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const y = interpolate(rise, [0, 1], [60, 0]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.navy} 0%, ${C.tealDeeper} 100%)` }}>
      <GirihPattern opacity={0.06} size={96} />
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
        <g transform={`translate(540 ${1280 + y})`}>
          {/* Warm glow */}
          <ellipse cx="0" cy="-40" rx="340" ry="180" fill={C.amber} opacity="0.14" />
          {/* Rehal (wooden book stand) */}
          <path d="M -210 180 L 90 -50 L 120 -25 L -160 205 Z" fill={C.gold} opacity="0.85" />
          <path d="M 210 180 L -90 -50 L -120 -25 L 160 205 Z" fill="#9A7642" />
          {/* Open book */}
          <path d="M -260 -110 Q -130 -150 0 -95 Q 130 -150 260 -110 L 235 15 Q 115 -25 0 20 Q -115 -25 -235 15 Z" fill={C.ivory} stroke={C.gold} strokeWidth="4" />
          <line x1="0" y1="-95" x2="0" y2="20" stroke={C.gold} strokeWidth="3" />
          {/* Text lines */}
          {[-70, -45, -20].map((ly, i) => (
            <g key={i} stroke={C.gold} strokeWidth="2.5" opacity="0.65">
              <line x1="-205" y1={ly} x2="-35" y2={ly + 12} />
              <line x1="35" y1={ly + 12} x2="205" y2={ly} />
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
