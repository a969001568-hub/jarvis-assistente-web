import { createFileRoute } from "@tanstack/react-router";
import { requestSpeech } from "@/lib/speech-request.server";
import { VOICE_DIRECTION } from "@/lib/voice-profile";

export const Route = createFileRoute("/api/speech")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let text = "";
        let rate = 1;
        try {
          const body = await request.json();
          text = String(body.text ?? "").trim().slice(0, 2400);
          const { clampVoiceRate } = await import("@/lib/jarvis-updates");
          rate = clampVoiceRate(body.rate);
        } catch {}
        if (!text) return Response.json({ error: "Texto vazio." }, { status: 400 });
        // Preferred voice: ElevenLabs stock British butler-like voice, re-framed
        // as the same SSE PCM events the browser player already understands.
        if (process.env["ELEVENLABS_API_KEY"]) {
          const { elevenLabsSpeech } = await import("@/lib/elevenlabs-speech.server");
          const voice = await elevenLabsSpeech(text, request.signal, rate).catch(() => null);
          if (voice) return voice;
        }
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return Response.json({ error: "Chave de IA não configurada." }, { status: 401 });
        const prompt = VOICE_DIRECTION + text;
        try {
          const upstream = await requestSpeech(
            {
              baseURL: "https://ai.gateway.lovable.dev",
              apiKey,
              model: "google/gemini-3.1-flash-tts-preview",
              format: "gemini",
              voice: "Iapetus",
            },
            prompt,
            false,
            request.signal,
          );
          return new Response(upstream.body, {
            status: upstream.status,
            headers: {
              "Content-Type": upstream.headers.get("Content-Type") ?? "text/event-stream",
              "Cache-Control": "no-cache",
            },
          });
        } catch (e) {
          if (request.signal.aborted) return new Response(null, { status: 499 });
          throw e;
        }
      },
    },
  },
});
