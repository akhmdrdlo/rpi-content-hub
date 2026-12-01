import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../../brand";

export const CaravanHorizon: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const move = interpolate(frame, [0, durationInFrames], [40, -60]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.navy} 0%, #2B5E73 55%, ${C.gold} 100%)` }}>
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
        {/* Sun / warm horizon glow */}
        <circle cx="540" cy="1280" r="220" fill={C.sand} opacity="0.22" />
        {/* Distant palms */}
        <g fill={C.tealDeeper} opacity="0.75" transform="translate(150 1320)">
          <rect x="-8" y="0" width="16" height="190" />
          <path d="M 0 0 Q -70 -35 -110 20 Q -50 10 0 0 Z" />
          <path d="M 0 0 Q 70 -35 110 20 Q 50 10 0 0 Z" />
          <path d="M 0 0 Q -40 -70 -10 -110 Q 10 -50 0 0 Z" />
        </g>
        {/* Distant silhouettes (abstracted caravan shapes, no faces) */}
        <g transform={`translate(${move} 1455)`} fill={C.tealDeeper}>
          {[0, 150, 310].map((x, idx) => (
            <g key={idx} transform={`translate(${x} 0)`}>
              <ellipse cx="36" cy="24" rx="28" ry="18" />
              <path d="M 60 18 Q 75 -15 86 -20 L 94 -12 Q 82 4 68 28 Z" />
              <rect x="16" y="34" width="7" height="32" />
              <rect x="46" y="34" width="7" height="32" />
            </g>
          ))}
        </g>
        {/* Foreground dune */}
        <path d="M 0 1480 Q 420 1420 1080 1520 L 1080 1920 L 0 1920 Z" fill={C.tealDeeper} />
      </svg>
    </AbsoluteFill>
  );
};
