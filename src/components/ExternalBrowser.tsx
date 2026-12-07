import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowUpRight, Globe, Loader2, RotateCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { browserDestination } from "@/lib/workspace";
import { searchTheWeb } from "@/lib/browser.functions";

type Result = { title: string; url: string; snippet: string };
type View = { kind: "home" } | { kind: "search"; q: string; results: Result[] } | { kind: "page"; url: string };

/** Turns what the user typed into a URL when it looks like an address; otherwise null (meaning: search). */
function asAddress(text: string): string | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  if (/^https:\/\//i.test(t)) return browserDestination(t);
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(t)) return browserDestination(`https://${t}`);
  return null;
}

export function ExternalBrowser({ initialUrl, onClose }: { initialUrl: string; onClose: () => void }) {
  const start: View = initialUrl ? { kind: "page", url: initialUrl } : { kind: "home" };
  const [history, setHistory] = useState<View[]>([start]);
  const view: View = history[history.length - 1] ?? start;
  const [address, setAddress] = useState(initialUrl);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const search = useServerFn(searchTheWeb);
  const go = (next: View) => { setHistory((h) => [...h, next]); setAddress(next.kind === "page" ? next.url : next.kind === "search" ? next.q : ""); };

  const submit = async (text: string) => {
    const q = text.trim(); if (!q) return;
    setError("");
    const url = asAddress(q);
    if (url) { go({ kind: "page", url }); return; }
    setLoading(true);
    try { const { results } = await search({ data: { q } }); go({ kind: "search", q, results }); if (!results.length) setError("Nenhum resultado encontrado agora. Tente outras palavras."); }
    catch { setError("A pesquisa não respondeu. Verifique a conexão e tente de novo."); }
    finally { setLoading(false); }
  };
  const back = () => setHistory((h) => { if (h.length < 2) return h; const n = h.slice(0, -1); const v = n[n.length - 1]; if (!v) return h; setAddress(v.kind === "page" ? v.url : v.kind === "search" ? v.q : ""); return n; });

  return <section className="external-browser" aria-label="Navegador do JARVIS">
    <div className="flex items-center justify-between gap-2"><h3 className="hud-label flex items-center gap-2"><Globe className="size-4" />Navegação web</h3><Button size="icon" variant="ghost" onClick={onClose} aria-label="Fechar navegador"><X /></Button></div>
    <form className="browser-address" onSubmit={(e) => { e.preventDefault(); void submit(address); }}>
      <Button type="button" size="icon" variant="ghost" disabled={history.length < 2} onClick={back} aria-label="Voltar" title="Voltar"><ArrowLeft /></Button>
      <input aria-label="Pesquisar ou digitar endereço" placeholder="Pesquise na web ou digite um endereço" value={address} onChange={(e) => setAddress(e.target.value)} />
      <Button type="submit" size="icon" variant="secondary" aria-label="Pesquisar" title="Pesquisar" disabled={loading}>{loading ? <Loader2 className="animate-spin" /> : <Search />}</Button>
      {view.kind === "page" && <><Button type="button" size="icon" variant="ghost" onClick={() => setRevision((r) => r + 1)} aria-label="Recarregar página" title="Recarregar"><RotateCw /></Button><Button type="button" size="icon" variant="ghost" onClick={() => window.open(view.url, "_blank", "noopener,noreferrer")} aria-label="Abrir página em outra guia" title="Abrir em outra guia"><ArrowUpRight /></Button></>}
    </form>
    {error && <p role="alert" className="my-2 text-sm text-destructive">{error}</p>}
    {view.kind === "home" && <div className="browser-home py-6 text-center"><p className="font-display text-lg">Nova aba</p><p className="mt-1 text-sm text-muted-foreground">Escreva o que quiser pesquisar, como no Google, ou um endereço como g1.globo.com.</p></div>}
    {view.kind === "search" && <ol className="browser-results mt-3 space-y-3 overflow-y-auto" style={{ maxHeight: 520 }}>
      {view.results.map((r) => { let host = ""; try { host = new URL(r.url).hostname.replace(/^www\./, ""); } catch { /* ignore */ } return <li key={r.url} className="rounded-md border border-border p-3">
        <button type="button" className="text-left text-sm font-medium text-primary hover:underline" onClick={() => { const u = browserDestination(r.url); if (u) go({ kind: "page", url: u }); else window.open(r.url, "_blank", "noopener,noreferrer"); }}>{r.title}</button>
        <p className="text-xs text-muted-foreground">{host}</p>
        {r.snippet && <p className="mt-1 text-sm text-foreground/80">{r.snippet}</p>}
      </li>; })}
    </ol>}
    {view.kind === "page" && <><p className="my-2 text-xs text-muted-foreground">Alguns sites (Google, Instagram, WhatsApp) não deixam ser abertos aqui dentro. Se a página ficar em branco, use o botão de abrir em outra guia.</p>
    <iframe key={`${view.url}-${revision}`} src={view.url} title="Página externa" referrerPolicy="no-referrer" sandbox="allow-scripts allow-forms allow-same-origin allow-popups" /></>}
  </section>;
}
