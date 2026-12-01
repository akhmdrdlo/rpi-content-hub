import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, HEADLINE, SERIF } from "../brand";
import { Headline } from "./Headline";
import { SafeBox } from "./SafeBox";
import { GirihPattern, MosqueSkyline, Rosette, ScallopEdge, StarMedallion } from "./ornaments";

export const CtaOutro: React.FC<{
  badge?: string;
  showBank?: boolean;
  title?: string;
  subtitle?: string;
}> = ({
  badge,
  showBank = false,
  title = "Salurkan sedekah terbaikmu",
  subtitle,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const opacity = interpolate(enter, [0, 1], [0.6, 1]);
  const translateY = interpolate(enter, [0, 1], [24, 0]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.green} 0%, ${C.tealDeeper} 100%)` }}>
      <GirihPattern opacity={0.07} size={110} />
      {/* Decorative right-edge teal panel with scallop + rosette (outside safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 0,
          width: 140,
          background: C.tealDeep,
        }}
      >
        <ScallopEdge height={1920} style={{ position: "absolute", right: "100%", top: 0 }} />
        <StarMedallion size={44} drop={130} style={{ position: "absolute", top: 0, right: 34 }} />
        <StarMedallion size={32} drop={75} style={{ position: "absolute", top: 0, right: 86, opacity: 0.85 }} />
      </div>
      <Rosette
        medallion
        hatch
        size={260}
        strokeWidth={0.85}
        style={{ position: "absolute", top: "48%", right: 10, transform: "translateY(-50%)", opacity: 0.9 }}
      />
      <MosqueSkyline
        color={C.sand}
        opacity={0.18}
        height={240}
        style={{ position: "absolute", bottom: 0, left: 0 }}
      />

      <SafeBox>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 32,
            width: "100%",
            opacity,
            transform: `translateY(${translateY}px)`,
          }}
        >
          {badge ? (
            <div
              style={{
                fontFamily: HEADLINE,
                fontWeight: 800,
                fontSize: 44,
                color: "#1A1A1A",
                background: C.amber,
                borderRadius: 999,
                padding: "14px 32px",
              }}
            >
              {badge}
            </div>
          ) : (
            <div
              style={{
                borderTop: `2px dotted ${C.gold}`,
                paddingTop: 14,
                fontFamily: BODY,
                fontWeight: 600,
                fontSize: 28,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: C.sand,
              }}
            >
              Rumah Pelopor Indonesia
            </div>
          )}

          <Headline text={title} size={70} />

          {subtitle ? (
            <div
              style={{
                fontFamily: SERIF,
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: 44,
                color: C.sand,
                lineHeight: 1.25,
              }}
            >
              {subtitle}
            </div>
          ) : null}

          {showBank ? (
            <div
              style={{
                background: C.navy,
                border: `4px solid ${C.amber}`,
                borderRadius: 28,
                padding: 32,
                width: "100%",
                boxShadow: "0 14px 36px rgba(0,0,0,0.28)",
              }}
            >
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.surface }}>
                Bank Syariah Indonesia (BSI)
              </div>
              <div
                style={{
                  fontFamily: HEADLINE,
                  fontWeight: 800,
                  fontSize: 72,
                  color: C.amber,
                  letterSpacing: 2,
                  margin: "6px 0",
                }}
              >
                2025-2045-09
              </div>
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.surface }}>
                a.n. Rumah Pelopor Indonesia
              </div>
            </div>
          ) : null}

          <div
            style={{
              fontFamily: BODY,
              fontWeight: 700,
              fontSize: 42,
              color: "#FFFFFF",
              lineHeight: 1.45,
              borderLeft: `6px solid ${C.gold}`,
              paddingLeft: 24,
            }}
          >
            @kamipelopor
            <br />
            www.rumahpelopor.org
          </div>
        </div>
      </SafeBox>
    </AbsoluteFill>
  );
};
