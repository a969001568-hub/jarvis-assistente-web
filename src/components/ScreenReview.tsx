import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Monitor, ScanEye, Square, Check, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useJarvisAuth } from "@/lib/auth-context";
import { analyzeInterface } from "@/lib/interface.functions";
import { applyProposal, WIDGETS, type LayoutProposal } from "@/lib/workspace";
import type { WorkspaceController } from "@/hooks/use-workspace";

export function ScreenReview({ controller, occupied }: { controller: WorkspaceController; occupied: boolean }) {
  const { user } = useJarvisAuth(); const analyze = useServerFn(analyzeInterface); const video = useRef<HTMLVideoElement>(null); const stream = useRef<MediaStream | null>(null); const mounted = useRef(true);
  const [active, setActive] = useState(false); const [capturing, setCapturing] = useState(false); const [image, setImage] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [proposal, setProposal] = useState<LayoutProposal | null>(null); const [applied, setApplied] = useState(false);
  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setActive(false); if (video.current) video.current.srcObject = null; };
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; stream.current?.getTracks().forEach((t) => t.stop()); }; }, []);
  useEffect(() => { if (active && video.current && stream.current) { video.current.srcObject = stream.current; void video.current.play().catch(() => setError("Não foi possível exibir a prévia da tela.")); } }, [active]);
  useEffect(() => { stop(); setImage(""); setProposal(null); setApplied(false); }, [user?.id]);
  const start = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) { setError("Compartilhamento de tela não está disponível neste navegador ou nesta prévia. Abra o JARVIS publicado no Chrome."); return; }
    setError(""); setCapturing(true);
    try { const media = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false }); if (!mounted.current) { media.getTracks().forEach((t) => t.stop()); return; } stream.current = media; setActive(true); media.getVideoTracks()[0]?.addEventListener("ended", stop, { once: true }); }
    catch { if (mounted.current) setError("Compartilhamento cancelado ou não autorizado pelo Chrome."); }
    finally { if (mounted.current) setCapturing(false); }
  };
  const capture = () => {
    const element = video.current; if (!element?.videoWidth || !element.videoHeight) { setError("Aguarde a imagem da tela aparecer."); return; }
    const canvas = document.createElement("canvas"); const scale = Math.min(1, 1280 / element.videoWidth); canvas.width = Math.round(element.videoWidth * scale); canvas.height = Math.round(element.videoHeight * scale); const context = canvas.getContext("2d"); if (!context) return;
    context.drawImage(element, 0, 0, canvas.width, canvas.height); setImage(canvas.toDataURL("image/jpeg", .75)); setProposal(null); setApplied(false); setError("");
  };
  const submit = async () => {
    if (!image || !user || busy || occupied || !window.confirm("Esta captura será enviada à IA e pode conter informações pessoais. Deseja analisar esta imagem?")) return;
    setBusy(true); setError("");
    try { const result = await analyze({ data: { image, consent: true, settings: controller.settings } }); if (mounted.current) { setProposal(result); setApplied(false); } }
    catch (e) { if (mounted.current) setError(e instanceof Error ? e.message : "Não foi possível analisar."); }
    finally { if (mounted.current) setBusy(false); }
  };
  const next = proposal ? applyProposal(controller.settings, proposal) : null;
  const describe = (tiles: typeof controller.settings.tiles) => tiles.map((t) => `${WIDGETS.find((w) => w.id === t.id)?.title} · ${t.pinned ? "barra" : "espaço"} · ${t.size === "wide" ? "amplo" : "compacto"}`);
  return <section className="screen-review" aria-labelledby="screen-title"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="screen-title" className="hud-label">Visão do JARVIS</h2><p className="mt-2 text-sm text-muted-foreground">{active ? "Tela compartilhada · nenhuma gravação automática" : "Compartilhamento desligado"}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={capturing} onClick={() => active ? stop() : void start()}>{active ? <Square /> : <Monitor />}{active ? "Parar compartilhamento" : capturing ? "Aguardando Chrome…" : "Compartilhar tela"}</Button>{active && <Button size="sm" variant="secondary" onClick={capture}><ScanEye />Capturar quadro</Button>}</div></div>
    {active && <video ref={video} autoPlay playsInline muted aria-label="Prévia local da tela compartilhada" className="screen-preview" />}
    {image && <div className="mt-4"><img src={image} alt="Captura escolhida para análise, ainda não enviada" className="screen-preview" /><div className="mt-2 flex flex-wrap items-center gap-2"><Button size="sm" disabled={!user || busy || occupied || !controller.ready} onClick={() => void submit()}>{busy ? <LoaderCircle className="animate-spin" /> : <ScanEye />}{busy ? "Analisando…" : "Analisar interface"}</Button><Button size="sm" variant="ghost" disabled={busy} onClick={() => { setImage(""); setProposal(null); }}>Descartar captura</Button>{!user && <p className="text-xs text-muted-foreground">Entre com Google para enviar a captura à IA.</p>}</div></div>}
    {error && <p role="status" className="mt-3 text-sm text-destructive">{error}</p>}
    {proposal && next && <div className="mt-4"><p className="whitespace-pre-wrap text-sm">{proposal.explanation}</p><div className="layout-comparison"><div><h3 className="hud-label">Atual</h3>{describe(controller.settings.tiles).map((t) => <p key={t} className="mt-2 text-xs text-muted-foreground">{t}</p>)}</div><div><h3 className="hud-label">Proposto</h3>{describe(next.tiles).map((t) => <p key={t} className="mt-2 text-xs">{t}</p>)}</div></div>{proposal.changes.map((c, i) => <p key={i} className="mt-2 text-xs text-muted-foreground">{c.reason}</p>)}<div className="mt-3 flex gap-2"><Button size="sm" disabled={applied || !proposal.changes.length || controller.saving || !controller.ready} onClick={async () => { if (await controller.update(next)) setApplied(true); }}><Check />{applied ? "Aplicado ao seu espaço" : "Aplicar ao meu espaço"}</Button>{applied && <Button size="sm" variant="ghost" disabled={!controller.canUndo || controller.saving} onClick={async () => { if (await controller.undo()) setApplied(false); }}><RotateCcw />Desfazer</Button>}</div></div>}
  </section>;
}