import React from "react";
import { HEADLINE } from "../brand";

export const Headline: React.FC<{
  text: string;
  size?: number;
  color?: string;
  shadow?: boolean;
}> = ({ text, size = 84, color = "#FFFFFF", shadow = true }) => (
  <div
    style={{
      fontFamily: HEADLINE,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.12,
      color,
      textShadow: shadow ? "0 4px 18px rgba(0,0,0,0.45)" : undefined,
    }}
  >
    {text}
  </div>
);
