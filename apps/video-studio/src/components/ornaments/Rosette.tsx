import React, { useId } from "react";
import { C } from "../../brand";
import { HatchFill } from "./HatchFill";

const RINGS: [number, number, number, number, number][] = [
  [58, 96, 15, 16, 11.25],
  [36, 70, 13, 8, 0],
  [14, 40, 8, 8, 22.5],
];

const petal = (r1: number, r2: number, w: number) => {
  const m = (r1 + r2) / 2;
  return `M0 ${-r1}C${w} ${-m} ${w * 0.6} ${-r2 + 4} 0 ${-r2}C${-w * 0.6} ${-r2 + 4} ${-w} ${-m} 0 ${-r1}Z`;
};

export const Rosette: React.FC<{
  size?: number;
  color?: string;
  strokeWidth?: number;
  hatch?: boolean;
  medallion?: boolean;
  discColor?: string;
  drawProgress?: number;
  style?: React.CSSProperties;
}> = ({
  size = 240,
  color = C.gold,
  strokeWidth = 0.9,
  hatch = false,
  medallion = false,
  discColor = C.tealDeep,
  drawProgress = 1,
  style,
}) => {
  const id = useId();
  const fill = hatch ? `url(#${id})` : "none";
  const dash = drawProgress < 1 ? 640 : undefined;
  const dashOffset = drawProgress < 1 ? 640 * (1 - drawProgress) : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="-100 -100 200 200"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      style={{ pointerEvents: "none", ...style }}
    >
      {hatch && (
        <defs>
          <HatchFill id={id} color={color} />
        </defs>
      )}
      {medallion && <circle r="99" fill={discColor} stroke="none" />}
      <circle r="98" strokeDasharray={dash} strokeDashoffset={dashOffset} />
      <circle r="94" strokeDasharray="0.6 2.4" strokeLinecap="round" opacity={drawProgress} />
      {RINGS.map(([r1, r2, w, n, off]) => {
        const d = petal(r1, r2, w);
        return Array.from({ length: n }, (_, i) => (
          <path
            key={`${r1}-${i}`}
            d={d}
            fill={r1 === 36 ? fill : "none"}
            strokeDasharray={dash}
            strokeDashoffset={dashOffset}
            transform={`rotate(${off + (360 / n) * i})`}
          />
        ));
      })}
      <rect x="-30" y="-30" width="60" height="60" strokeDasharray={dash} strokeDashoffset={dashOffset} />
      <rect x="-30" y="-30" width="60" height="60" transform="rotate(45)" strokeDasharray={dash} strokeDashoffset={dashOffset} />
      <circle r="12" fill={fill} />
      <circle r="5" />
    </svg>
  );
};
