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
import { Audio, Video } from "@remotion/media";
import { BODY, C, HEADLINE, hasPublicFile } from "./brand";
import { CtaOutro } from "./components/CtaOutro";
import { Headline } from "./components/Headline";
import { KineticCaptions } from "./components/KineticCaptions";
import { LogoPill } from "./components/LogoPill";
import { SafeBox } from "./components/SafeBox";
import { GirihPattern, MosqueSkyline } from "./components/ornaments";
import type { Job } from "./schema";

const HOOK_SEC = 3;
const OUTRO_SEC = 3;

type Scene = NonNullable<Job["content"]["script_scenes"]>[number];

export const calculateTypeDMetadata: CalculateMetadataFunction<Job> = ({ props }) => {
  const fps = props.format.fps;
  const scenes = props.content.script_scenes ?? [];
  const sceneFrames = scenes.reduce((sum, s) => sum + Math.round(s.duration_sec * fps), 0);
  const bodyFrames = sceneFrames || Math.round(Math.max(5, props.format.target_duration_sec - OUTRO_SEC) * fps);
  return {
    durationInFrames: bodyFrames + OUTRO_SEC * fps,
    fps,
    width: props.format.width,
    height: props.format.height,
  };
};

const KenBurnsPhoto: React.FC<{ asset: string; dur: number; index: number }> = ({ asset, dur, index }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = index % 2 === 0 ? 1 + 0.08 * p : 1.08 - 0.08 * p;

  if (!hasPublicFile(asset)) {
    return (
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.green} 0%, ${C.navy} 100%)` }}>
        <GirihPattern opacity={0.07} />
        <MosqueSkyline opacity={0.2} height={220} style={{ position: "absolute", bottom: 0, left: 0 }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Img src={staticFile(asset)} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(scale) }} />
      <AbsoluteFill style={{ background: C.overlay }} />
    </AbsoluteFill>
  );
};

export const TypeDSkitsDoc: React.FC<Job> = (job) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scenes: Scene[] = job.content.script_scenes ?? [];
  const sceneFrames = scenes.reduce((sum, s) => sum + Math.round(s.duration_sec * fps), 0);
  const bodyFrames = sceneFrames || Math.round(Math.max(5, job.format.target_duration_sec - OUTRO_SEC) * fps);
  const outroFrames = OUTRO_SEC * fps;

  const localFile = job.source?.local_file;
  const hasVideo = Boolean(localFile && hasPublicFile(localFile));
  if (localFile && !hasVideo) {
    console.warn(`[TypeDSkitsDoc] Missing public/${localFile}; using photo/branded fallback.`);
  }

  const fallbackLines = scenes.map((s) => s.overlay_text).filter((x): x is string => Boolean(x));
  const { bgm_file, bgm_volume, voiceover_file } = job.audio ?? {};

  let cursor = 0;
  const chapterStarts = scenes.map((s) => {
    const start = cursor;
    const dur = Math.round(s.duration_sec * fps);
    cursor += dur;
    return { scene: s, start, dur };
  });

  const activeChapter = chapterStarts.find((c) => frame >= c.start && frame < c.start + c.dur);

  return (
    <AbsoluteFill style={{ background: C.tealDeeper }}>
      <Sequence durationInFrames={bodyFrames} name="Skit & Dokumenter">
        {hasVideo && localFile ? (
          <AbsoluteFill>
            <Video src={staticFile(localFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,46,31,0.5) 0%, rgba(11,46,31,0.15) 45%, rgba(11,46,31,0.78) 100%)" }} />
          </AbsoluteFill>
        ) : scenes.length > 0 ? (
          chapterStarts.map(({ scene, start, dur }, idx) => (
            <Sequence key={scene.scene} from={start} durationInFrames={dur} name={`Scene ${scene.scene}`}>
              <KenBurnsPhoto asset={scene.visual_asset} dur={dur} index={idx} />
              {hasPublicFile("sfx/whoosh.mp3") && idx > 0 ? (
                <Audio src={staticFile("sfx/whoosh.mp3")} volume={0.35} />
              ) : null}
            </Sequence>
          ))
        ) : (
          <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.green} 0%, ${C.navy} 100%)` }}>
            <GirihPattern opacity={0.07} />
          </AbsoluteFill>
        )}

        <SafeBox justify="space-between">
          <div style={{ paddingTop: 120 }}>
            {frame < HOOK_SEC * fps ? (
              <Headline text={job.content.hook_3sec} size={74} />
            ) : activeChapter?.scene.overlay_text ? (
              <div
                style={{
                  background: C.ivory,
                  borderLeft: `10px solid ${C.amber}`,
                  borderRadius: 18,
                  padding: "16px 26px",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
                }}
              >
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 24, color: C.green, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  {job.content.headline ?? "Kisah Pelopor"}
                </div>
                <div style={{ fontFamily: HEADLINE, fontWeight: 800, fontSize: 40, color: C.navy, marginTop: 4 }}>
                  {activeChapter.scene.overlay_text}
                </div>
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", paddingBottom: 16 }}>
            <KineticCaptions
              captionsFile={job.source?.captions_file}
              fallbackLines={fallbackLines}
              startAfterSec={HOOK_SEC}
            />
            {job.source?.speaker ? (
              <div
                style={{
                  alignSelf: "flex-start",
                  background: "rgba(250,248,245,0.95)",
                  borderRadius: 999,
                  padding: "10px 24px",
                  fontFamily: BODY,
                  fontWeight: 700,
                  fontSize: 30,
                  color: C.navy,
                }}
              >
                {job.source.speaker}
              </div>
            ) : null}
          </div>
        </SafeBox>
      </Sequence>

      <Sequence from={bodyFrames} durationInFrames={outroFrames} name="Outro">
        <CtaOutro
          badge={job.content.cta_outro?.urgency_badge}
          showBank={job.content.cta_outro?.show_bank_info ?? false}
          title="Dukung kemandirian & kebaikan bersama"
          subtitle="Rumah Pelopor Indonesia"
        />
      </Sequence>

      <LogoPill />
      {hasPublicFile("sfx/pop.mp3") ? <Audio src={staticFile("sfx/pop.mp3")} volume={0.4} /> : null}
      {bgm_file && hasPublicFile(bgm_file) ? <Audio src={staticFile(bgm_file)} volume={bgm_volume ?? 0.15} /> : null}
      {voiceover_file && hasPublicFile(voiceover_file) ? <Audio src={staticFile(voiceover_file)} /> : null}
    </AbsoluteFill>
  );
};
