import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, HEADLINE, SERIF, hasPublicFile } from "./brand";
import { CtaOutro } from "./components/CtaOutro";
import { Headline } from "./components/Headline";
import { LogoPill } from "./components/LogoPill";
import { SafeBox } from "./components/SafeBox";
import { SVG_SCENES, isLightScene } from "./assets/svg";
import dalilBank from "../../../shared/data/dalil-bank.json";
import type { Job } from "./schema";

const OUTRO_SEC = 3;
const HOOK_SEC = 3;

type DalilEntry = {
  id: string;
  source: string;
  arabic?: string;
  translation_id: string;
  verified?: boolean;
};

function findVerifiedDalil(id?: string | null): DalilEntry | null {
  if (!id) return null;
  const found = (dalilBank as DalilEntry[]).find((d) => d.id === id && d.verified === true);
  return found ?? null;
}

export const calculateTypeCMetadata: CalculateMetadataFunction<Job> = ({ props }) => {
  const fps = props.format.fps;
  const scenes = props.content.script_scenes ?? [];
  const sceneFrames = scenes.reduce((sum, s) => sum + Math.round(s.duration_sec * fps), 0);
  return {
    durationInFrames: (sceneFrames || HOOK_SEC * fps) + OUTRO_SEC * fps,
    fps,
    width: props.format.width,
    height: props.format.height,
  };
};

const SceneOverlay: React.FC<{
  index: number;
  text?: string;
  hook?: string;
  lightBg: boolean;
  dalil?: DalilEntry | null;
}> = ({ index, text, hook, lightBg, dalil }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const display = hook && frame < HOOK_SEC * fps ? hook : text;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const y = hook && frame < HOOK_SEC * fps ? 0 : interpolate(enter, [0, 1], [18, 0]);

  return (
    <SafeBox justify="center">
      <div style={{ transform: `translateY(${y}px)`, display: "flex", flexDirection: "column", gap: 24, width: "100%" }}>
        <div
          style={{
            borderTop: `2px dotted ${C.gold}`,
            paddingTop: 12,
            fontFamily: BODY,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: lightBg ? C.navy : C.sand,
          }}
        >
          No. {String(index).padStart(2, "0")} · Sirah & Edukasi
        </div>
        {display ? (
          <Headline text={display} size={74} color={lightBg ? C.navy : "#FFFFFF"} shadow={!lightBg} />
        ) : null}
        {dalil ? (
          <div
            style={{
              background: lightBg ? C.surface : "rgba(11, 46, 31, 0.85)",
              borderLeft: `8px solid ${C.gold}`,
              borderRadius: 20,
              padding: "24px 28px",
              marginTop: 8,
            }}
          >
            {dalil.arabic ? (
              <div
                style={{
                  fontFamily: SERIF,
                  fontSize: 40,
                  lineHeight: 1.5,
                  color: lightBg ? C.navy : C.sand,
                  textAlign: "right",
                  marginBottom: 12,
                }}
              >
                {dalil.arabic}
              </div>
            ) : null}
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 30, lineHeight: 1.4, color: lightBg ? C.navy : "#FFFFFF" }}>
              “{dalil.translation_id}”
            </div>
            <div style={{ fontFamily: HEADLINE, fontWeight: 700, fontSize: 26, color: C.amber, marginTop: 10 }}>
              {dalil.source}
            </div>
          </div>
        ) : null}
      </div>
    </SafeBox>
  );
};

export const TypeCVectorSirah: React.FC<Job> = (job) => {
  const { fps } = useVideoConfig();
  const scenes = job.content.script_scenes ?? [];
  const verifiedDalil = job.syariah_verification.verified_by_human
    ? findVerifiedDalil(job.syariah_verification.dalil_id)
    : null;
  const { bgm_file, bgm_volume, voiceover_file } = job.audio ?? {};
  // rules.md: no BGM over recited dalil/ayat.
  const effectiveBgmVolume = verifiedDalil ? 0 : (bgm_volume ?? 0.15);

  let from = scenes.length ? 0 : HOOK_SEC * fps;
  const sequences = scenes.map((scene, i) => {
    const dur = Math.round(scene.duration_sec * fps);
    const SceneComp = SVG_SCENES[scene.visual_asset] ?? SVG_SCENES["COMPONENT:RosetteBloom"];
    const light = isLightScene(scene.visual_asset);
    const seq = (
      <Sequence key={scene.scene} from={from} durationInFrames={dur} name={`Scene ${scene.scene}`}>
        <SceneComp />
        <SceneOverlay
          index={scene.scene}
          text={scene.overlay_text}
          hook={i === 0 ? job.content.hook_3sec : undefined}
          lightBg={light}
          dalil={i === scenes.length - 1 ? verifiedDalil : null}
        />
      </Sequence>
    );
    from += dur;
    return seq;
  });

  return (
    <AbsoluteFill style={{ background: C.tealDeeper }}>
      {scenes.length === 0 ? (
        <Sequence durationInFrames={HOOK_SEC * fps} name="Hook">
          <SafeBox>
            <Headline text={job.content.hook_3sec} />
          </SafeBox>
        </Sequence>
      ) : null}
      {sequences}
      <Sequence from={from} durationInFrames={OUTRO_SEC * fps} name="Outro">
        <CtaOutro
          showBank={job.content.cta_outro?.show_bank_info ?? false}
          title={job.content.headline ?? "Pelajari & teladani kisah penuh hikmah"}
          subtitle="Rumah Pelopor Indonesia"
        />
      </Sequence>
      <LogoPill />
      {bgm_file && effectiveBgmVolume > 0 && hasPublicFile(bgm_file) ? (
        <Audio src={staticFile(bgm_file)} volume={effectiveBgmVolume} />
      ) : null}
      {voiceover_file && hasPublicFile(voiceover_file) ? <Audio src={staticFile(voiceover_file)} /> : null}
    </AbsoluteFill>
  );
};
