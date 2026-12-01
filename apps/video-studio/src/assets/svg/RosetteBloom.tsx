import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../../brand";
import { GirihPattern, MosqueSkyline, Rosette, ScallopEdge, StarMedallion } from "../../components/ornaments";

export const RosetteBloom: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drawProgress = interpolate(frame, [0, Math.min(durationInFrames * 0.65, 90)], [0.1, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: C.ivory }}>
      {/* Right deep teal band with cusped scallop edge (narrower so it frames, never overlaps SafeBox text) */}
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 150, background: C.tealDeep }}>
        <GirihPattern opacity={0.08} size={96} />
        <ScallopEdge height={1920} style={{ position: "absolute", right: "100%", top: 0 }} />
        <StarMedallion size={48} drop={150} style={{ position: "absolute", top: 0, right: 36 }} />
        <StarMedallion size={34} drop={86} style={{ position: "absolute", top: 0, right: 92, opacity: 0.85 }} />
      </div>

      {/* Bloom rosette straddling the seam above center so it never collides with headline */}
      <Rosette
        medallion
        hatch
        size={300}
        strokeWidth={0.9}
        drawProgress={drawProgress}
        style={{ position: "absolute", top: 320, right: 10 }}
      />

      <MosqueSkyline
        color={C.sand}
        opacity={0.55}
        height={220}
        style={{ position: "absolute", bottom: 0, left: 0 }}
      />
    </AbsoluteFill>
  );
};
