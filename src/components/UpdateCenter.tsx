import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, LoaderCircle, Play, RotateCcw, Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useJarvisAuth } from "@/lib/auth-context";
import { installUpdate, ownerStatus } from "@/lib/updates.functions";
import { isInstalled, UPDATES, type Runtime, type UpdateId } from "@/lib/jarvis-updates";
import { CodeReview } from "@/components/CodeReview";

export function UpdateCenter({ runtime, onRuntime, onTestVoice, testing }: { runtime: Runtime; onRuntime: (r: Runtime) => void; onTestVoice: () => void; testing: boolean }) {
  const { user } = useJarvisAuth();
  const checkOwner = useServerFn(ownerStatus);
  const install = useServerFn(installUpdate);
  const [owner, setOwner] = useState(false);
  const [busy, setBusy] = useState<UpdateId | null>(null);
  const [message, setMessage] = useState("");
  const [lastInstalled, setLastInstalled] = useState<UpdateId | null>(null);
  useEffect(() => {
    let active = true; setOwner(false);
    if (user) checkOwner().then((r) => { if (active) setOwner(r.owner); }).catch(() => { if (active) setOwner(false); });
    return () => { active = false; };
  }, [user, checkOwner]);
  const run = async (id: UpdateId, rollback: boolean) => {
    if (busy) return;
    setBusy(id); setMessage("");
    try {
      const next = await install({ data: { id, rollback } });
      onRuntime(next); setLastInstalled(rollback ? null : id);
      setMessage(rollback ? "Atualização desfeita para todos." : "Atualização instalada para todos os usuários.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Não foi possível instalar."); }
    finally { setBusy(null); }
  };
  return <section className="update-center" aria-labelledby="update-title">
    <div className="flex items-center justify-between gap-2"><h2 id="update-title" className="hud-label flex items-center gap-2"><Sparkles className="size-4" />Evolução do JARVIS</h2><span className="text-xs text-muted-foreground">REV {runtime.revision}</span></div>
    <Button variant="outline" size="sm" className="mt-3 w-full" disabled={testing} onClick={onTestVoice}>{testing ? <LoaderCircle className="animate-spin" /> : <Play />}{testing ? "Falando…" : "Testar voz atual"}</Button>
    <div className="mt-3 grid gap-2">{UPDATES.map((u) => { const done = isInstalled(runtime, u.id); return <div key={u.id} className="update-card" data-installed={done}>
      <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{u.title}</p>{done && <CheckCircle2 className="size-4 text-primary" aria-label="Instalada" />}</div>
      <p className="mt-1 text-xs text-muted-foreground">{u.reason}</p>
      {owner && <div className="mt-2 flex flex-wrap gap-2">{!done && <Button size="sm" variant="secondary" disabled={!!busy} onClick={() => run(u.id, false)}>{busy === u.id ? <LoaderCircle className="animate-spin" /> : <Sparkles />}Instalar</Button>}{done && lastInstalled === u.id && <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => run(u.id, true)}><RotateCcw />Desfazer</Button>}</div>}
    </div>; })}</div>
    {!owner && <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground"><Lock className="mt-0.5 size-3 shrink-0" />{user ? "Esta conta pode usar o JARVIS, mas apenas a conta autorizada instala atualizações." : "Entre com a conta autorizada para instalar atualizações."}</p>}
    {message && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}
    <details className="mt-3"><summary className="cursor-pointer text-xs text-muted-foreground">Mudanças de código: baixar cópia revisada</summary><CodeReview /></details>
  </section>;
}