import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const ownerStatus = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error) throw new Error("Não foi possível verificar a permissão.");
  return { owner: Boolean(data) };
});

export const installUpdate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.enum(["voice-calm-v1", "focus-layout-v1"]), rollback: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.rpc("install_jarvis_update", { p_update: data.id, p_rollback: data.rollback });
    if (error) throw new Error(error.code === "42501" ? "Somente a conta autorizada pode instalar atualizações." : error.message);
    const r = row as { voice_rate?: number; focus_layout?: boolean; revision?: number };
    return { voiceRate: Number(r.voice_rate ?? 1), focusLayout: Boolean(r.focus_layout), revision: r.revision ?? 0 };
  });