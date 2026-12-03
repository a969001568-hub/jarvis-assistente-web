import { describe, expect, it } from "vitest";
import { applyProposal, browserDestination, DEFAULT_WORKSPACE, moveTile, workspaceSchema } from "@/lib/workspace";
import { simulateInvestment, effectiveRate } from "@/lib/investments";
import { calendarRange } from "@/lib/calendar";

describe("personal workspace", () => {
  it("moves a widget without duplicating it or changing its pin", () => {
    const tiles = moveTile(DEFAULT_WORKSPACE.tiles, "economy", "news");
    expect(tiles.map((t) => t.id)).toEqual(["clock", "weather", "economy", "news", "routine"]);
    expect(tiles.find((t) => t.id === "economy")?.pinned).toBe(false);
  });
  it("rejects unrecognized widgets and duplicate placements", () => {
    expect(workspaceSchema.safeParse({ ...DEFAULT_WORKSPACE, tiles: [{ id: "run-code", pinned: false, size: "wide" }] }).success).toBe(false);
    expect(workspaceSchema.safeParse({ ...DEFAULT_WORKSPACE, tiles: [DEFAULT_WORKSPACE.tiles[0], DEFAULT_WORKSPACE.tiles[0]] }).success).toBe(false);
  });
  it("applies only validated layout changes and leaves routines and profiles intact", () => {
    const input = { ...DEFAULT_WORKSPACE, watchlist: ["caiosalem"] };
    const result = applyProposal(input, { explanation: "Mover para o espaço", changes: [{ id: "weather", action: "unpin", reason: "Mais espaço" }, { id: "routine", action: "first", reason: "Prioridade" }] });
    expect(result.tiles[0]?.id).toBe("routine");
    expect(result.tiles.find((t) => t.id === "weather")?.pinned).toBe(false);
    expect(result.watchlist).toEqual(["caiosalem"]);
    expect(input.tiles.find((t) => t.id === "weather")?.pinned).toBe(true);
  });
  it("rejects local or credential-bearing browser destinations", () => {
    for (const url of ["https://127.0.0.1", "https://router.local", "https://[::1]", "https://user:password@example.com", "http://example.com", "https://example.com:8443"]) expect(browserDestination(url)).toBeNull();
    expect(browserDestination("https://www.instagram.com/caiosalem/")).toBe("https://www.instagram.com/caiosalem/");
  });
});
describe("calendar date rules", () => {
  it("displays the exclusive all-day end as the preceding calendar date", () => {
    expect(calendarRange({ date: "2026-10-21" }, { date: "2026-10-24" })).toBe("21/10/2026 — 23/10/2026 · Dias inteiros");
    expect(calendarRange({ date: "2026-10-30" }, { date: "2026-10-31" })).toBe("30/10/2026 · Dia inteiro");
  });
  it("does not subtract a day from timed events", () => {
    const range = calendarRange({ dateTime: "2026-10-21T09:00:00-03:00", timeZone: "America/Sao_Paulo" }, { dateTime: "2026-10-21T10:00:00-03:00" });
    expect(range).toContain("09:00"); expect(range).toContain("10:00");
  });
});
describe("investment scenarios", () => {
  it("compounds a 10 percent annual rate to 1100 after 12 months on 1000", () => {
    const result = simulateInvestment({ principal: 1000, contribution: 0, months: 12, annualRate: 10, taxPercent: 20, fees: 5 });
    expect(result.gross).toBeCloseTo(1100, 8); expect(result.tax).toBeCloseTo(20, 8); expect(result.net).toBeCloseTo(1075, 8);
  });
  it("adds contributions at month end and charges no gain tax on losses", () => {
    const result = simulateInvestment({ principal: 1000, contribution: 100, months: 1, annualRate: -12, taxPercent: 20, fees: 0 });
    expect(result.gross).toBeCloseTo(1000 * Math.pow(.88, 1 / 12) + 100, 8); expect(result.invested).toBe(1100); expect(result.tax).toBe(0);
  });
  it("separates percent-of-CDI and inflation-linked assumptions", () => {
    expect(effectiveRate("cdi", 115, 10)).toBe(11.5);
    expect(effectiveRate("ipca", 6, 4)).toBeCloseTo(10.24, 8);
  });
});