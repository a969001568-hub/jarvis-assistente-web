import { createFileRoute } from "@tanstack/react-router";

// Public, non-personal presentation settings; the table itself is server-only.
export const Route = createFileRoute("/api/runtime")({
  server: { handlers: { GET: async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.from("jarvis_runtime").select("voice_rate,focus_layout,revision").eq("id", true).is("user_id", null).maybeSingle();
    return Response.json({ voiceRate: Number(data?.voice_rate ?? 1), focusLayout: Boolean(data?.focus_layout), revision: data?.revision ?? 0 }, { headers: { "Cache-Control": "no-store" } });
  } } },
});