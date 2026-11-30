import { z } from "zod";

export const WIDGETS = [
  { id: "clock", title: "Horário local" }, { id: "weather", title: "Clima" },
  { id: "news", title: "Radar de notícias" }, { id: "memory", title: "Memória" },
  { id: "routine", title: "Minha rotina" }, { id: "calendar", title: "Agenda" },
  { id: "gmail", title: "Gmail importante" }, { id: "economy", title: "Economia" },
  { id: "whatsapp", title: "WhatsApp" }, { id: "instagram", title: "Instagram" },
] as const;
export const widgetId = z.enum(["clock", "weather", "news", "memory", "routine", "calendar", "gmail", "economy", "whatsapp", "instagram"]);
export type WidgetId = z.infer<typeof widgetId>;
export const tileSchema = z.object({ id: widgetId, size: z.enum(["compact", "wide"]), pinned: z.boolean() }).strict();
export const routineSchema = z.object({ id: z.string().min(1).max(80), title: z.string().trim().min(1).max(120), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), completedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable() }).strict();
export const workspaceSchema = z.object({
  tiles: z.array(tileSchema).max(10).refine((tiles) => new Set(tiles.map((t) => t.id)).size === tiles.length, "Widgets duplicados."),
  routines: z.array(routineSchema).max(100),
  watchlist: z.array(z.string().regex(/^[a-zA-Z0-9_.]{1,30}$/)).max(50),
}).strict();
export type Workspace = z.infer<typeof workspaceSchema>;
export type Tile = z.infer<typeof tileSchema>;
export const DEFAULT_WORKSPACE: Workspace = {
  tiles: [{ id: "clock", size: "compact", pinned: true }, { id: "weather", size: "wide", pinned: true }, { id: "news", size: "wide", pinned: false }, { id: "routine", size: "compact", pinned: false }, { id: "economy", size: "wide", pinned: false }],
  routines: [], watchlist: [],
};
export function moveTile(tiles: Tile[], id: WidgetId, target: WidgetId): Tile[] {
  const from = tiles.findIndex((t) => t.id === id); const to = tiles.findIndex((t) => t.id === target);
  if (from < 0 || to < 0 || from === to) return tiles;
  const next = [...tiles]; const [tile] = next.splice(from, 1);
  if (!tile) return tiles;
  next.splice(to, 0, tile); return next;
}
export const proposalSchema = z.object({
  explanation: z.string().min(1).max(3000),
  changes: z.array(z.object({ id: widgetId, action: z.enum(["add", "remove", "pin", "unpin", "compact", "wide", "first", "last"]), reason: z.string().min(1).max(300) }).strict()).max(10),
}).strict();
export type LayoutProposal = z.infer<typeof proposalSchema>;
export function applyProposal(workspace: Workspace, proposal: LayoutProposal): Workspace {
  let tiles = [...workspace.tiles];
  for (const { id, action } of proposalSchema.parse(proposal).changes) {
    const tile = tiles.find((t) => t.id === id);
    if (action === "add" && !tile) tiles.push({ id, size: "compact", pinned: false });
    if (!tile) continue;
    if (action === "remove") tiles = tiles.filter((t) => t.id !== id);
    if (action === "pin" || action === "unpin") tiles = tiles.map((t) => t.id === id ? { ...t, pinned: action === "pin" } : t);
    if (action === "compact" || action === "wide") tiles = tiles.map((t) => t.id === id ? { ...t, size: action } : t);
    if (action === "first") tiles = [tile, ...tiles.filter((t) => t.id !== id)];
    if (action === "last") tiles = [...tiles.filter((t) => t.id !== id), tile];
  }
  return workspaceSchema.parse({ ...workspace, tiles });
}
export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function browserDestination(raw: string): string | null {
  try { const url = new URL(raw); if (url.protocol !== "https:" || url.username || url.password || url.port || !url.hostname.includes(".") || /(^|\.)(localhost|local|internal)$/.test(url.hostname) || /^\d+(\.\d+){3}$/.test(url.hostname) || url.hostname.includes(":")) return null; return url.href; } catch { return null; }
}