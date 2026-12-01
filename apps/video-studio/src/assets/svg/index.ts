import React from "react";
import { DesertNight } from "./DesertNight";
import { MosqueArch } from "./MosqueArch";
import { ScrollBook } from "./ScrollBook";
import { LanternGlow } from "./LanternGlow";
import { RosetteBloom } from "./RosetteBloom";
import { CaravanHorizon } from "./CaravanHorizon";

export const SVG_SCENES: Record<string, React.FC> = {
  "COMPONENT:DesertNight": DesertNight,
  "COMPONENT:MosqueArch": MosqueArch,
  "COMPONENT:MosqueSkyline": MosqueArch,
  "COMPONENT:ScrollBook": ScrollBook,
  "COMPONENT:LanternGlow": LanternGlow,
  "COMPONENT:RosetteBloom": RosetteBloom,
  "COMPONENT:ArabesqueTitle": RosetteBloom,
  "COMPONENT:CaravanHorizon": CaravanHorizon,
};

export const isLightScene = (visualAsset: string) =>
  visualAsset === "COMPONENT:RosetteBloom" || visualAsset === "COMPONENT:ArabesqueTitle";
