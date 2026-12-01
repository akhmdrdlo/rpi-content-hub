import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../../brand";
import { GirihPattern, MosqueSkyline } from "../../components/ornaments";

export const MosqueArch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const glow = interpolate(Math.sin(frame / 16), [-1, 1], [0.22, 0.38]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, ${C.tealDeep} 0%, ${C.tealDeeper} 100%)` }}>
      <GirihPattern opacity={0.08} size={100} />
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
        <defs>
          <radialGradient id="archGlow" cx="50%" cy="45%" r="45%">
            <stop offset="0%" stopColor={C.amber} stopOpacity={glow} />
            <stop offset="100%" stopColor={C.tealDeeper} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#archGlow)" />
        {/* Pointed Islamic arch frame */}
        <g transform={`translate(540 960) scale(${0.92 + 0.08 * grow}) translate(-540 -960)`}>
          <path
            d="M 140 1760 L 140 760 Q 140 420 540 280 Q 940 420 940 760 L 940 1760"
            fill="none"
            stroke={C.gold}
            strokeWidth="3"
          />
          <path
            d="M 176 1760 L 176 775 Q 176 460 540 326 Q 904 460 904 775 L 904 1760"
            fill="none"
            stroke={C.gold}
            strokeWidth="1.5"
            strokeDasharray="4 8"
          />
        </g>
      </svg>
      <MosqueSkyline
        color={C.sand}
        opacity={0.28}
        height={280}
        style={{ position: "absolute", bottom: 0, left: 0 }}
      />
    </AbsoluteFill>
  );
};
