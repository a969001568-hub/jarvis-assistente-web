export type UpdateId = "voice-calm-v1" | "focus-layout-v1";
export type Runtime = { voiceRate: number; focusLayout: boolean; revision: number };
export const DEFAULT_RUNTIME: Runtime = { voiceRate: 1, focusLayout: false, revision: 0 };
export const UPDATES: { id: UpdateId; title: string; reason: string }[] = [
  { id: "voice-calm-v1", title: "Voz mais serena", reason: "Reduz o ritmo em 4% e mantém a resposta em um único fluxo, sem cortes entre frases." },
  { id: "focus-layout-v1", title: "Central imersiva", reason: "Abre o JARVIS com o núcleo de voz em destaque e os painéis recolhidos até você chamá-los." },
];
export function clampVoiceRate(value: unknown) {
  const n = typeof value === "number" && Number.isFinite(value) ? value : 1;
  return Math.min(1.05, Math.max(0.9, n));
}
export function isInstalled(runtime: Runtime, id: UpdateId) {
  return id === "voice-calm-v1" ? runtime.voiceRate <= 0.96 : runtime.focusLayout;
}