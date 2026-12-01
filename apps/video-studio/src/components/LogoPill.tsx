import React from "react";
import { Img, staticFile } from "remotion";
import { C, HEADLINE, SAFE, hasPublicFile } from "../brand";

export const LogoPill: React.FC = () => {
  const hasLogo = hasPublicFile("logo/rpi-logo.png");
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.top,
        left: SAFE.left,
        background: "#FFFFFF",
        borderRadius: 999,
        padding: "16px 28px",
        display: "flex",
        alignItems: "center",
        boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
      }}
    >
      {hasLogo ? (
        <Img src={staticFile("logo/rpi-logo.png")} style={{ height: 64 }} />
      ) : (
        <span style={{ fontFamily: HEADLINE, fontWeight: 800, fontSize: 32, color: C.green }}>
          Rumah Pelopor Indonesia
        </span>
      )}
    </div>
  );
};
