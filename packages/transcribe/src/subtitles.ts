import type { TranscriptSegment } from "./types.js";

function formatTimestamp(ms: number, msSeparator: "," | "."): string {
  const totalMs = Math.max(0, Math.round(ms));
  const hours = Math.floor(totalMs / 3_600_000);
  const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
  const seconds = Math.floor((totalMs % 60_000) / 1_000);
  const millis = totalMs % 1_000;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  const mmm = String(millis).padStart(3, "0");

  return `${hh}:${mm}:${ss}${msSeparator}${mmm}`;
}

/**
 * Formats transcript segments as SubRip (SRT) subtitles.
 * Uses `HH:MM:SS,mmm` timestamps and 1-based cue indices.
 */
export function toSrt(segments: TranscriptSegment[]): string {
  if (segments.length === 0) {
    return "";
  }

  return (
    segments
      .map((seg, index) => {
        const start = formatTimestamp(seg.startMs, ",");
        const end = formatTimestamp(seg.endMs, ",");
        return `${index + 1}\n${start} --> ${end}\n${seg.text.trim()}`;
      })
      .join("\n\n") + "\n"
  );
}

/**
 * Formats transcript segments as WebVTT (VTT) subtitles.
 * Uses `WEBVTT` header and `HH:MM:SS.mmm` timestamps.
 */
export function toVtt(segments: TranscriptSegment[]): string {
  if (segments.length === 0) {
    return "WEBVTT\n";
  }

  const cues = segments
    .map((seg) => {
      const start = formatTimestamp(seg.startMs, ".");
      const end = formatTimestamp(seg.endMs, ".");
      return `${start} --> ${end}\n${seg.text.trim()}`;
    })
    .join("\n\n");

  return `WEBVTT\n\n${cues}\n`;
}
