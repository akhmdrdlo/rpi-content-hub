import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BODY, C, HEADLINE, SAFE, hasPublicFile, parseHmsToSec } from "./brand";
import { CtaOutro } from "./components/CtaOutro";
import { Headline } from "./components/Headline";
import { KineticCaptions } from "./components/KineticCaptions";
import { LogoPill } from "./components/LogoPill";
import { SafeBox } from "./components/SafeBox";
import { GirihPattern, MosqueSkyline, Rosette } from "./components/ornaments";
import type { Job } from "./schema";

const HOOK_SEC = 3;
const OUTRO_SEC = 3;

function clipDurationSec(job: Job): number {
  const start = parseHmsToSec(job.source?.start);
  const end = parseHmsToSec(job.source?.end);
  if (start !== null && end !== null && end > start) {
    return end - start;
  }
  return Math.max(5, job.format.target_duration_sec - OUTRO_SEC);
}

export const calculateTypeAMetadata: CalculateMetadataFunction<Job> = ({ props }) => {
  const fps = props.format.fps;
  const clipSec = clipDurationSec(props);
  return {
    durationInFrames: Math.round((clipSec + OUTRO_SEC) * fps),
    fps,
    width: props.format.width,
    height: props.format.height,
  };
};

const SpeakerLowerThird: React.FC<{ speaker?: string; sourceTitle?: string }> = ({ speaker, sourceTitle }) => {
  if (!speaker && !sourceTitle) return null;
  return (
    <div
      style={{
        background: C.ivory,
        borderLeft: `10px solid ${C.green}`,
        borderRadius: 18,
        padding: "18px 26px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.28)",
        maxWidth: "100%",
      }}
    >
      {speaker ? (
        <div style={{ fontFamily: HEADLINE, fontWeight: 800, fontSize: 38, color: C.navy }}>{speaker}</div>
      ) : null}
      {sourceTitle ? (
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: C.green, marginTop: 4 }}>{sourceTitle}</div>
      ) : null}
    </div>
  );
};

export const TypeAClipper: React.FC<Job> = (job) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clipFrames = Math.round(clipDurationSec(job) * fps);
  const outroFrames = OUTRO_SEC * fps;
  const localFile = job.source?.local_file;
  const hasVideo = Boolean(localFile && hasPublicFile(localFile));
  if (localFile && !hasVideo) {
    console.warn(`[TypeAClipper] Missing public/${localFile}; using branded fallback.`);
  }

  const fallbackLines = (job.content.script_scenes ?? [])
    .map((s) => s.overlay_text)
    .filter((x): x is string => Boolean(x));

  const { bgm_file, bgm_volume } = job.audio ?? {};

  return (
    <AbsoluteFill style={{ background: C.tealDeeper }}>
      <Sequence durationInFrames={clipFrames} name="Klip Kajian">
        {hasVideo && localFile ? (
          <AbsoluteFill>
            <Video
              src={staticFile(localFile)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <AbsoluteFill
              style={{
                background: "linear-gradient(180deg, rgba(11,46,31,0.55) 0%, rgba(11,46,31,0.18) 45%, rgba(11,46,31,0.78) 100%)",
              }}
            />
          </AbsoluteFill>
        ) : (
          <AbsoluteFill style={{ background: `linear-gradient(160deg, ${C.tealDeep} 0%, ${C.navy} 100%)` }}>
            <GirihPattern opacity={0.07} size={96} />
            <Rosette
              hatch
              size={380}
              style={{ position: "absolute", top: "38%", right: -120, opacity: 0.35 }}
            />
            <MosqueSkyline opacity={0.2} height={240} style={{ position: "absolute", bottom: 0, left: 0 }} />
          </AbsoluteFill>
        )}

        <SafeBox justify="space-between">
          {/* Top slot below LogoPill: Hook visible from frame 0 for 3s */}
          <div style={{ paddingTop: 120 }}>
            {frame < HOOK_SEC * fps ? <Headline text={job.content.hook_3sec} size={72} /> : null}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%", paddingBottom: 16 }}>
            <KineticCaptions
              captionsFile={job.source?.captions_file}
              fallbackLines={fallbackLines}
              startAfterSec={HOOK_SEC}
            />
            <SpeakerLowerThird speaker={job.source?.speaker} sourceTitle={job.source?.source_title} />
          </div>
        </SafeBox>
      </Sequence>

      <Sequence from={clipFrames} durationInFrames={outroFrames} name="Outro">
        <CtaOutro
          showBank={false}
          title="Simak kajian penuhnya & bagikan kebaikan"
          subtitle="Semoga menjadi ilmu yang bermanfaat"
        />
      </Sequence>

      <LogoPill />
      {bgm_file && hasPublicFile(bgm_file) ? <Audio src={staticFile(bgm_file)} volume={bgm_volume ?? 0.12} /> : null}
      <div style={{ position: "absolute", top: SAFE.top, right: SAFE.right, width: 1, height: 1 }} />
    </AbsoluteFill>
  );
};
