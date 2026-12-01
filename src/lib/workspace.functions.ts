import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { DEFAULT_WORKSPACE, workspaceSchema } from "./workspace";

export const loadWorkspace = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("jarvis_workspaces").select("settings,revision").eq("user_id", context.userId).maybeSingle();
  if (error) throw new Error("Não foi possível carregar seu espaço pessoal.");
  const parsed = workspaceSchema.safeParse(data?.settings);
  const settings = parsed.success ? parsed.data : structuredClone(DEFAULT_WORKSPACE);
  if (!data) {
    const { data: owner, error: ownerError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (ownerError) throw new Error("Não foi possível verificar suas preferências iniciais.");
    if (owner) settings.watchlist = ["juh_mmaynart", "dayli.maju", "ditras.novo", "arthur_rodio", "be.agopian"];
  }
  return { settings, revision: data?.revision ?? 0 };
});
export const saveWorkspace = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ settings: workspaceSchema, revision: z.number().int().nonnegative() }).strict().parse(input))
  .handler(async ({ data, context }) => {
    const { data: existing, error: readError } = await context.supabase.from("jarvis_workspaces").select("revision").eq("user_id", context.userId).maybeSingle();
    if (readError) throw new Error("Não foi possível verificar seu espaço.");
    const values = { settings: JSON.parse(JSON.stringify(data.settings)), revision: data.revision + 1, updated_at: new Date().toISOString() };
    const result = existing
      ? await context.supabase.from("jarvis_workspaces").update(values).eq("user_id", context.userId).eq("revision", data.revision).select("revision").maybeSingle()
      : await context.supabase.from("jarvis_workspaces").insert({ user_id: context.userId, ...values }).select("revision").single();
    if (result.error || !result.data) throw new Error("Seu espaço mudou em outra janela. Recarregue antes de salvar novamente.");
    return { revision: result.data.revision };
  });