import { useState } from "react";
import { ArrowUpRight, Globe, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { browserDestination } from "@/lib/workspace";

export function ExternalBrowser({ initialUrl, onClose }: { initialUrl: string; onClose: () => void }) {
  const [address, setAddress] = useState(initialUrl); const [url, setUrl] = useState(initialUrl); const [revision, setRevision] = useState(0); const [error, setError] = useState("");
  return <section className="external-browser" aria-label="Navegador do JARVIS">
    <div className="flex items-center justify-between gap-2"><h3 className="hud-label flex items-center gap-2"><Globe className="size-4" />Navegação web</h3><Button size="icon" variant="ghost" onClick={onClose} aria-label="Fechar navegador"><X /></Button></div>
    <form className="browser-address" onSubmit={(e) => { e.preventDefault(); const next = browserDestination(address); if (!next) { setError("Informe um endereço HTTPS público, sem credenciais."); return; } setError(""); setUrl(next); }}><input aria-label="Endereço da página" value={address} onChange={(e) => setAddress(e.target.value)} /><Button type="submit" size="icon" variant="secondary" aria-label="Abrir endereço" title="Abrir endereço"><Globe /></Button><Button type="button" size="icon" variant="ghost" onClick={() => setRevision((r) => r + 1)} aria-label="Recarregar página" title="Recarregar"><RotateCw /></Button><Button type="button" size="icon" variant="ghost" onClick={() => window.open(url, "_blank", "noopener,noreferrer")} aria-label="Abrir página em outra guia" title="Abrir em outra guia"><ArrowUpRight /></Button></form>
    <p className="my-2 text-xs text-muted-foreground">Instagram e WhatsApp podem bloquear a abertura aqui. Nesse caso, abra em outra guia; navegar não conecta mensagens ao JARVIS.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <iframe key={`${url}-${revision}`} src={url} title="Página externa" referrerPolicy="no-referrer" sandbox="allow-scripts allow-forms allow-same-origin allow-popups" />
  </section>;
}