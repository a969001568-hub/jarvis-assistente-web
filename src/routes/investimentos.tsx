import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InvestmentSimulator } from "@/components/InvestmentSimulator";

export const Route = createFileRoute("/investimentos")({ head: () => ({ meta: [
  { title: "JARVIS — Simulação de investimentos" }, { name: "description", content: "Compare cenários de investimento, aportes e custos, incluindo caixinhas Nubank, sem movimentar dinheiro." },
  { property: "og:title", content: "JARVIS — Simulação de investimentos" }, { property: "og:description", content: "Cenários transparentes de rendimento e risco na sua central JARVIS." },
  { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
] }), component: Investments });
function Investments() { return <main className="investment-page"><Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Voltar ao JARVIS</Link></Button><InvestmentSimulator /></main>; }