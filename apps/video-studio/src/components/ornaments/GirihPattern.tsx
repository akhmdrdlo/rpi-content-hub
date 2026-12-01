import React, { useId } from "react";

export const GirihPattern: React.FC<{
  color?: string;
  opacity?: number;
  size?: number;
}> = ({ color = "#FFFFFF", opacity = 0.07, size = 96 }) => {
  const id = useId();
  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}
    >
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" viewBox="0 0 48 48">
          <g fill="none" stroke={color} strokeWidth="0.8">
            <rect x="14" y="14" width="20" height="20" />
            <rect x="14" y="14" width="20" height="20" transform="rotate(45 24 24)" />
            <path d="M0 0L14 14M48 0L34 14M0 48L14 34M48 48L34 34M24 0V9.9M24 48V38.1M0 24H9.9M48 24H38.1" />
            <circle cx="24" cy="24" r="4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};
