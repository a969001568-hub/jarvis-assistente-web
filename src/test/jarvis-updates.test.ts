import { describe, expect, it } from "vitest";
import { clampVoiceRate, isInstalled } from "@/lib/jarvis-updates";

describe("JARVIS installable updates", () => {
  it("keeps voice speed inside the calm range", () => {
    expect(clampVoiceRate(2)).toBe(1.05);
    expect(clampVoiceRate(0.5)).toBe(0.9);
  });
  it("treats the calmer voice as installed at 0.96", () => {
    expect(isInstalled({ voiceRate: 0.96, focusLayout: false, revision: 1 }, "voice-calm-v1")).toBe(true);
    expect(isInstalled({ voiceRate: 1, focusLayout: false, revision: 0 }, "voice-calm-v1")).toBe(false);
  });
});