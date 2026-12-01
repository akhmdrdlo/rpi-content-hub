import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../../brand";

const STARS = [
  [140, 260, 4], [320, 180, 3], [540, 310, 5], [760, 210, 3.5], [920, 340, 4],
  [210, 480, 3], [460, 430, 4], [690, 490, 3], [880, 560, 4.5], [160, 650, 3.5],
];

export const DesertNight: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [0, -36]);
  const twinkle = (i: number) => 0.45 + 0.55 * Math.abs(Math.sin((frame + i * 17) / 18));

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.tealDeeper} 0%, ${C.navy} 65%, #16384C 100%)` }}>
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
        {STARS.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={C.sand} opacity={twinkle(i)} />
        ))}
        {/* Crescent moon */}
        <g transform="translate(830 380)">
          <circle r="76" fill={C.amber} opacity="0.16" />
          <path d="M 10 -48 A 48 48 0 1 0 56 18 A 38 38 0 1 1 10 -48 Z" fill={C.sand} />
        </g>
        {/* Rolling dunes */}
        <g transform={`translate(${drift} 0)`}>
          <path d="M -80 1440 Q 260 1320 620 1420 T 1200 1380 L 1200 1920 L -80 1920 Z" fill={C.tealDeep} opacity="0.7" />
          <path d="M -40 1560 Q 340 1460 720 1580 T 1220 1540 L 1220 1920 L -40 1920 Z" fill={C.gold} opacity="0.28" />
          <path d="M -60 1690 Q 380 1620 800 1720 T 1240 1680 L 1240 1920 L -60 1920 Z" fill="#082E21" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
