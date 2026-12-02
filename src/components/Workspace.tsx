import { useRef, useState, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Grip, Pin, PinOff, Maximize2, Minimize2, Plus, Trash2, Settings2, Check, RotateCcw, Globe, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClockWidget, WeatherWidget, NewsWidget, StatusWidget } from "./Widgets";
import { ConnectedWidget, RoutineWidget, SocialWidget } from "./PersonalWidgets";
import { ExternalBrowser } from "./ExternalBrowser";
import { ScreenReview } from "./ScreenReview";
import { moveTile, WIDGETS, type Tile, type WidgetId } from "@/lib/workspace";
import type { WorkspaceController } from "@/hooks/use-workspace";

export type WorkspaceProps = { controller: WorkspaceController; state: string; mem: number; max: number; onConnect: () => void; onBrowse: (url: string) => void };
function WidgetTile({ tile, editing, controller, state, mem, max, onConnect, onBrowse }: WorkspaceProps & { tile: Tile; editing: boolean }) {
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null); const [dragging, setDragging] = useState(false); const { settings, update, ready, saving } = controller; const disabled = !ready || saving;
  const title = WIDGETS.find((w) => w.id === tile.id)?.title ?? tile.id;
  const change = (patch: Partial<Tile>) => void update({ ...settings, tiles: settings.tiles.map((t) => t.id === tile.id ? { ...t, ...patch } : t) });
  const move = (direction: number) => { const peers = settings.tiles.filter((t) => t.pinned === tile.pinned); const target = peers[peers.findIndex((t) => t.id === tile.id) + direction]; if (target) void update({ ...settings, tiles: moveTile(settings.tiles, tile.id, target.id) }); };
  const release = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current) return;
    const target = document.elementFromPoint(e.clientX, e.clientY); const zone = target?.closest<HTMLElement>("[data-widget-zone]")?.dataset['widgetZone']; const id = target?.closest<HTMLElement>("[data-widget-id]")?.dataset['widgetId'];
    if (drag.current.moved && zone) {
      const next = settings.tiles.map((t) => t.id === tile.id ? { ...t, pinned: zone === "rail" } : t);
      const targetId = WIDGETS.find((w) => w.id === id)?.id;
      void update({ ...settings, tiles: targetId ? moveTile(next, tile.id, targetId) : [...next.filter((t) => t.id !== tile.id), ...next.filter((t) => t.id === tile.id)] });
    }
    drag.current = null; setDragging(false);
  };
  return <section className="workspace-tile" data-widget-id={tile.id} data-size={tile.size} data-dragging={dragging} aria-label={title}>
    <div className="tile-heading"><h3 className="hud-label">{title}</h3>{editing && <Button variant="ghost" size="icon" className="tile-grip" disabled={disabled} aria-label={`Arrastar ${title}`} title="Arrastar widget" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, moved: false }; }} onPointerMove={(e) => { if (drag.current && Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y) > 8) { drag.current.moved = true; setDragging(true); } }} onPointerUp={release} onPointerCancel={() => { drag.current = null; setDragging(false); }}><Grip /></Button>}</div>
    {editing && <div className="tile-tools"><Button size="icon" variant="ghost" disabled={disabled} aria-label={`Mover ${title} para cima`} title="Mover para cima" onClick={() => move(-1)}><ArrowUp /></Button><Button size="icon" variant="ghost" disabled={disabled} aria-label={`Mover ${title} para baixo`} title="Mover para baixo" onClick={() => move(1)}><ArrowDown /></Button><Button size="icon" variant="ghost" disabled={disabled} aria-label={`${tile.pinned ? "Desafixar" : "Fixar"} ${title}`} title={tile.pinned ? "Mover para o espaço" : "Fixar na barra"} onClick={() => change({ pinned: !tile.pinned })}>{tile.pinned ? <PinOff /> : <Pin />}</Button><Button size="icon" variant="ghost" disabled={disabled} aria-label={`${tile.size === "wide" ? "Compactar" : "Ampliar"} ${title}`} title="Alterar tamanho" onClick={() => change({ size: tile.size === "wide" ? "compact" : "wide" })}>{tile.size === "wide" ? <Minimize2 /> : <Maximize2 />}</Button><Button size="icon" variant="ghost" disabled={disabled} aria-label={`Remover ${title}`} title="Remover widget" onClick={() => void update({ ...settings, tiles: settings.tiles.filter((t) => t.id !== tile.id) })}><Trash2 /></Button></div>}
    <div className="tile-content">
      {tile.id === "clock" && <ClockWidget />}{tile.id === "weather" && <WeatherWidget />}{tile.id === "news" && <NewsWidget />}{tile.id === "memory" && <StatusWidget state={state} mem={mem} max={max} />}
      {tile.id === "routine" && <RoutineWidget controller={controller} />}{tile.id === "calendar" && <ConnectedWidget service="google_calendar" onConnect={onConnect} />}{tile.id === "gmail" && <ConnectedWidget service="google_mail" onConnect={onConnect} />}
      {tile.id === "economy" && <><NewsWidget initialCategory="Economia" /><Button asChild variant="outline" className="mt-4" size="sm"><Link to="/investimentos"><Landmark />Simular investimento</Link></Button></>}
      {(tile.id === "whatsapp" || tile.id === "instagram") && <SocialWidget service={tile.id} settings={settings} update={update} disabled={disabled} onBrowse={onBrowse} />}
    </div>
  </section>;
}
export function WorkspaceRail(props: WorkspaceProps & { editing: boolean }) {
  return <div className="workspace-rail" data-widget-zone="rail">{props.controller.settings.tiles.filter((t) => t.pinned).map((tile) => <WidgetTile key={tile.id} {...props} tile={tile} />)}{!props.controller.settings.tiles.some((t) => t.pinned) && <p className="text-sm text-muted-foreground">Nenhum widget fixado.</p>}</div>;
}
export function WorkspaceBoard(props: WorkspaceProps & { editing: boolean; onEditing: (value: boolean) => void; occupied: boolean; browserUrl: string | null; onCloseBrowser: () => void }) {
  const { controller, editing } = props; const [catalog, setCatalog] = useState(false);
  const add = async (id: WidgetId) => { if (await controller.update({ ...controller.settings, tiles: [...controller.settings.tiles, { id, pinned: false, size: "compact" }] })) setCatalog(false); };
  return <section className="personal-workspace" aria-labelledby="personal-space-title"><div className="workspace-toolbar"><h2 id="personal-space-title" className="font-display text-lg">Meu espaço</h2><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" aria-pressed={editing} onClick={() => props.onEditing(!editing)}>{editing ? <Check /> : <Settings2 />}{editing ? "Concluir" : "Organizar"}</Button><Button size="sm" variant="secondary" disabled={!controller.ready || controller.saving || controller.settings.tiles.length >= 10} onClick={() => setCatalog(!catalog)}><Plus />Widget</Button><Button size="icon" variant="ghost" disabled={!controller.canUndo || controller.saving} title="Desfazer última alteração" aria-label="Desfazer organização" onClick={() => void controller.undo()}><RotateCcw /></Button><Button size="icon" variant="ghost" aria-label="Abrir navegador do JARVIS" title="Navegação web" onClick={() => props.onBrowse("https://www.wikipedia.org/")}><Globe /></Button><Button asChild variant="ghost" size="icon" title="Investimentos" aria-label="Simulação de investimentos"><Link to="/investimentos"><Landmark /></Link></Button></div></div>
    {controller.error && <p role="status" className="my-3 text-sm text-destructive">{controller.error}</p>}{controller.saving && <p role="status" className="text-xs text-muted-foreground">Salvando…</p>}
    {catalog && <div className="widget-catalog" aria-label="Catálogo de widgets">{WIDGETS.filter((w) => !controller.settings.tiles.some((t) => t.id === w.id)).map((w) => <Button key={w.id} size="sm" variant="outline" onClick={() => void add(w.id)} disabled={controller.saving}><Plus />{w.title}</Button>)}</div>}
    <div className="workspace-grid" data-widget-zone="board">{controller.settings.tiles.filter((t) => !t.pinned).map((tile) => <WidgetTile key={tile.id} {...props} tile={tile} />)}</div>
    {props.browserUrl && <ExternalBrowser key={props.browserUrl} initialUrl={props.browserUrl} onClose={props.onCloseBrowser} />}
    <ScreenReview controller={controller} occupied={props.occupied} />
  </section>;
}