import { describe, expect, it } from "vitest";
import { toSrt, toVtt } from "../src/index.js";

describe("toSrt", () => {
  it("returns an empty string for empty segments", () => {
    expect(toSrt([])).toBe("");
  });

  it("formats cues with 1-based indices and HH:MM:SS,mmm timestamps", () => {
    const out = toSrt([
      { startMs: 0, endMs: 2500, text: "Hello world" },
      { startMs: 3000, endMs: 5125, text: "  Second line  " },
    ]);

    expect(out).toBe(
      [
        "1",
        "00:00:00,000 --> 00:00:02,500",
        "Hello world",
        "",
        "2",
        "00:00:03,000 --> 00:00:05,125",
        "Second line",
        "",
      ].join("\n"),
    );
  });

  it("pads milliseconds to 3 digits", () => {
    const out = toSrt([
      { startMs: 5, endMs: 50, text: "Single and double digit ms" },
      { startMs: 1005, endMs: 1999, text: "One second" },
    ]);

    expect(out).toContain("00:00:00,005 --> 00:00:00,050");
    expect(out).toContain("00:00:01,005 --> 00:00:01,999");
  });

  it("formats multi-hour durations accurately", () => {
    const out = toSrt([
      { startMs: 3_661_005, endMs: 36_000_000, text: "Long recording" },
      { startMs: 360_000_000, endMs: 360_001_000, text: "Over 100 hours" },
    ]);

    expect(out).toContain("01:01:01,005 --> 10:00:00,000");
    expect(out).toContain("100:00:00,000 --> 100:00:01,000");
  });

  it("clamps negative timestamps to zero", () => {
    const out = toSrt([{ startMs: -100, endMs: 500, text: "Clamped" }]);
    expect(out).toContain("00:00:00,000 --> 00:00:00,500");
  });
});

describe("toVtt", () => {
  it("returns WEBVTT header for empty segments", () => {
    expect(toVtt([])).toBe("WEBVTT\n");
  });

  it("formats cues with WEBVTT header and HH:MM:SS.mmm timestamps", () => {
    const out = toVtt([
      { startMs: 0, endMs: 2500, text: "Hello world" },
      { startMs: 3000, endMs: 5125, text: "  Second line  " },
    ]);

    expect(out).toBe(
      [
        "WEBVTT",
        "",
        "00:00:00.000 --> 00:00:02.500",
        "Hello world",
        "",
        "00:00:03.000 --> 00:00:05.125",
        "Second line",
        "",
      ].join("\n"),
    );
  });

  it("pads milliseconds and handles multi-hour durations", () => {
    const out = toVtt([
      { startMs: 5, endMs: 50, text: "Short" },
      { startMs: 3_661_005, endMs: 36_000_000, text: "Multi-hour" },
    ]);

    expect(out).toContain("00:00:00.005 --> 00:00:00.050");
    expect(out).toContain("01:01:01.005 --> 10:00:00.000");
  });
});
