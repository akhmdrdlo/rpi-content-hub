import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, hasPublicFile } from "../brand";

export type WordCaption = { text: string; startMs: number; endMs: number };

type WhisperOjf = {
  transcription?: Array<{
    tokens?: Array<{
      text?: string;
      offsets?: { from?: number; to?: number };
    }>;
  }>;
};

function parseCaptionsJson(data: unknown): WordCaption[] {
  if (Array.isArray(data)) {
    return data
      .filter(
        (x): x is WordCaption =>
          Boolean(x && typeof x === "object" && typeof (x as WordCaption).text === "string" && typeof (x as WordCaption).startMs === "number"),
      )
      .map((x) => ({ text: x.text.trim(), startMs: x.startMs, endMs: x.endMs ?? x.startMs + 300 }))
      .filter((x) => x.text.length > 0);
  }
  const ojf = data as WhisperOjf;
  if (!Array.isArray(ojf?.transcription)) return [];
  const words: WordCaption[] = [];
  for (const seg of ojf.transcription) {
    for (const tok of seg.tokens ?? []) {
      const raw = tok.text ?? "";
      if (!raw || /^\[.*\]$/.test(raw.trim())) continue;
      const from = tok.offsets?.from;
      const to = tok.offsets?.to;
      if (typeof from !== "number" || typeof to !== "number") continue;
      // Whisper tokens carry leading spaces for new words; merge subwords when no leading space.
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (!raw.startsWith(" ") && words.length > 0 && !/^[.,!?]/.test(trimmed)) {
        const prev = words[words.length - 1];
        prev.text += trimmed;
        prev.endMs = Math.max(prev.endMs, to);
      } else if (/^[.,!?]+$/.test(trimmed) && words.length > 0) {
        words[words.length - 1].text += trimmed;
      } else {
        words.push({ text: trimmed, startMs: from, endMs: Math.max(to, from + 120) });
      }
    }
  }
  return words;
}

type CaptionChunk = { words: WordCaption[]; startMs: number; endMs: number };

function chunkWords(words: WordCaption[], maxWords = 4): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  for (let i = 0; i < words.length; i += maxWords) {
    const slice = words.slice(i, i + maxWords);
    chunks.push({
      words: slice,
      startMs: slice[0].startMs,
      endMs: slice[slice.length - 1].endMs,
    });
  }
  return chunks;
}

export const KineticCaptions: React.FC<{
  captionsFile?: string;
  fallbackLines?: string[];
  /** Delay in seconds before showing fallback lines (e.g. after 3s hook). */
  startAfterSec?: number;
  lineDurationSec?: number;
}> = ({ captionsFile, fallbackLines = [], startAfterSec = 0, lineDurationSec = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [words, setWords] = useState<WordCaption[] | null>(null);

  useEffect(() => {
    if (!captionsFile || !hasPublicFile(captionsFile)) {
      setWords([]);
      return;
    }
    const handle = delayRender(`Loading captions ${captionsFile}`);
    fetch(staticFile(captionsFile))
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setWords(json ? parseCaptionsJson(json) : []))
      .catch(() => setWords([]))
      .finally(() => continueRender(handle));
  }, [captionsFile]);

  const currentMs = (frame / fps) * 1000;

  // Build chunks from loaded captions, or synthesize word chunks from fallbackLines.
  const effectiveWords: WordCaption[] =
    words && words.length > 0
      ? words
      : fallbackLines.flatMap((line, idx) => {
          const lineStart = (startAfterSec + idx * lineDurationSec) * 1000;
          const parts = line.split(/\s+/).filter(Boolean);
          const perWord = (lineDurationSec * 1000) / Math.max(parts.length, 1);
          return parts.map((w, wi) => ({
            text: w,
            startMs: lineStart + wi * perWord,
            endMs: lineStart + (wi + 1) * perWord,
          }));
        });

  if (effectiveWords.length === 0) return null;

  const chunks = chunkWords(effectiveWords, 4);
  const activeChunk = chunks.find((c) => currentMs >= c.startMs && currentMs <= c.endMs);
  if (!activeChunk) return null;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "8px 16px",
        background: "rgba(11, 46, 31, 0.82)",
        borderLeft: `8px solid ${C.amber}`,
        borderRadius: 20,
        padding: "20px 28px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      }}
    >
      {activeChunk.words.map((w, idx) => {
        const isActive = currentMs >= w.startMs && currentMs <= w.endMs;
        return (
          <span
            key={`${w.startMs}-${idx}`}
            style={{
              fontFamily: BODY,
              fontWeight: 700,
              fontSize: 56,
              lineHeight: 1.2,
              color: isActive ? C.amber : "#FFFFFF",
              textShadow: "0 2px 10px rgba(0,0,0,0.6)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
