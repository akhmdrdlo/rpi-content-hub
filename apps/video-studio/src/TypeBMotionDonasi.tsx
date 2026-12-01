import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, HEADLINE, hasPublicFile } from "./brand";
import { CtaOutro } from "./components/CtaOutro";
import { Headline } from "./components/Headline";
import { LogoPill } from "./components/LogoPill";
import { SafeBox } from "./components/SafeBox";
import type { Job } from "./schema";

// Bank info must stay on screen >= 5s (CLAUDE.md B.3); it only appears in the outro, so the outro is 5s, not 3s.
export const OUTRO_SEC = 5;
const HOOK_SEC = 3;

type Scene = NonNullable<Job["content"]["script_scenes"]>[number];

export const calculateTypeBMetadata: CalculateMetadataFunction<Job> = ({ props }) => {
  const fps = props.format.fps;
  const scenes = props.content.script_scenes ?? [];
  const sceneFrames = scenes.reduce((sum, s) => sum + Math.round(s.duration_sec * fps), 0);
  return { durationInFrames: (sceneFrames || HOOK_SEC * fps) + OUTRO_SEC * fps, fps, width: props.format.width, height: props.format.height };
};

const motionStyle = (motion: Scene["motion"], frame: number, dur: number): React.CSSProperties => {
  const p = interpolate(frame, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  switch (motion) {
    case "ken-burns-out":
      return { scale: String(1.08 - 0.08 * p) };
    case "pan-left":
      return { scale: "1.08", translate: `${interpolate(p, [0, 1], [30, -30])}px 0px` };
    case "pan-right":
      return { scale: "1.08", translate: `${interpolate(p, [0, 1], [-30, 30])}px 0px` };
    case "static":
      return {};
    default:
      return { scale: String(1 + 0.08 * p) };
  }
};

const SceneBackground: React.FC<{ scene: Scene; dur: number }> = ({ scene, dur }) => {
  const frame = useCurrentFrame();
  if (scene.visual_asset.startsWith("COMPONENT:") || !hasPublicFile(scene.visual_asset)) {
    return <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.green} 0%, ${C.navy} 100%)` }} />;
  }
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(scene.visual_asset)}
        style={{ width: "100%", height: "100%", objectFit: "cover", ...motionStyle(scene.motion, frame, dur) }}
      />
      <AbsoluteFill style={{ background: C.overlay }} />
    </AbsoluteFill>
  );
};

const DonationTiers: React.FC<{ tiers: { label: string; amount: string }[] }> = ({ tiers }) => (
  <div
    style={{
      background: C.surface,
      borderRadius: 32,
      padding: 36,
      width: "100%",
      display: "flex",
      flexDirection: "column",
      gap: 20,
      boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
    }}
  >
    {tiers.map((t) => (
      <div
        key={t.label}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderLeft: `10px solid ${C.amber}`,
          paddingLeft: 20,
        }}
      >
        <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: C.navy }}>{t.label}</span>
        <span
          style={{
            fontFamily: HEADLINE,
            fontWeight: 800,
            fontSize: 40,
            color: "#1A1A1A",
            background: C.amber,
            borderRadius: 999,
            padding: "8px 22px",
          }}
        >
          {t.amount}
        </span>
      </div>
    ))}
  </div>
);

// Scene 1 shows the hook from frame 0 (no fade-in) for the first 3s, then its own overlay text.
const SceneText: React.FC<{ scene: Scene; hook?: string }> = ({ scene, hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const text = hook && frame < HOOK_SEC * fps ? hook : scene.overlay_text;
  const isTiers = scene.visual_asset.startsWith("COMPONENT:DonationTiers");
  return (
    <SafeBox>
      {text ? <Headline text={text} size={isTiers ? 68 : 84} /> : null}
      {isTiers && scene.tiers?.length ? <DonationTiers tiers={scene.tiers} /> : null}
    </SafeBox>
  );
};

export const TypeBMotionDonasi: React.FC<Job> = (job) => {
  const { fps } = useVideoConfig();
  const scenes = job.content.script_scenes ?? [];
  const { bgm_file, bgm_volume, voiceover_file } = job.audio ?? {};

  let from = scenes.length ? 0 : HOOK_SEC * fps;
  const sequences = scenes.map((scene, i) => {
    const dur = Math.round(scene.duration_sec * fps);
    if (!scene.visual_asset.startsWith("COMPONENT:") && !hasPublicFile(scene.visual_asset)) {
      console.warn(`[TypeBMotionDonasi] Missing public/${scene.visual_asset} (scene ${scene.scene}); using branded fallback.`);
    }
    const seq = (
      <Sequence key={scene.scene} from={from} durationInFrames={dur} name={`Scene ${scene.scene}`}>
        <SceneBackground scene={scene} dur={dur} />
        <SceneText scene={scene} hook={i === 0 ? job.content.hook_3sec : undefined} />
      </Sequence>
    );
    from += dur;
    return seq;
  });

  return (
    <AbsoluteFill style={{ background: C.green }}>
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
          badge={job.content.cta_outro?.urgency_badge}
          showBank={job.content.cta_outro?.show_bank_info !== false}
        />
      </Sequence>
      <LogoPill />
      {bgm_file && hasPublicFile(bgm_file) ? <Audio src={staticFile(bgm_file)} volume={bgm_volume ?? 0.15} /> : null}
      {voiceover_file && hasPublicFile(voiceover_file) ? <Audio src={staticFile(voiceover_file)} /> : null}
    </AbsoluteFill>
  );
};
