import React from "react";
import { AbsoluteFill } from "remotion";
import { SAFE } from "../brand";

export const SafeBox: React.FC<{
  children: React.ReactNode;
  justify?: React.CSSProperties["justifyContent"];
  gap?: number;
}> = ({ children, justify = "center", gap = 36 }) => (
  <AbsoluteFill
    style={{
      top: SAFE.top,
      bottom: SAFE.bottom,
      left: SAFE.left,
      right: SAFE.right,
      width: "auto",
      height: "auto",
      display: "flex",
      flexDirection: "column",
      justifyContent: justify,
      alignItems: "flex-start",
      gap,
    }}
  >
    {children}
  </AbsoluteFill>
);
