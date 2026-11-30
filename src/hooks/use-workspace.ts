import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { loadWorkspace, saveWorkspace } from "@/lib/workspace.functions";
import { useJarvisAuth } from "@/lib/auth-context";
import { DEFAULT_WORKSPACE, workspaceSchema, type Workspace } from "@/lib/workspace";

export function useWorkspace() {
  const { user, ready: authReady } = useJarvisAuth(); const load = useServerFn(loadWorkspace); const save = useServerFn(saveWorkspace);
  const [settings, setSettings] = useState<Workspace>(DEFAULT_WORKSPACE); const [ready, setReady] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const revision = useRef(0); const generation = useRef(0); const busy = useRef(false); const previous = useRef<Workspace | null>(null);
  useEffect(() => {
    if (!authReady) return;
    const token = ++generation.current; setReady(false); setSettings(DEFAULT_WORKSPACE); setError(""); previous.current = null; busy.current = false; setSaving(false);
    const initialize = async () => {
      try {
        if (user) { const result = await load(); if (generation.current !== token) return; revision.current = result.revision; setSettings(result.settings); }
        else { const raw = localStorage.getItem("jarvis_workspace_guest"); if (raw) { const parsed = workspaceSchema.safeParse(JSON.parse(raw)); if (parsed.success) setSettings(parsed.data); } }
        if (generation.current === token) setReady(true);
      } catch (e) { if (generation.current === token) setError(e instanceof Error ? e.message : "Não foi possível carregar o espaço."); }
    };
    void initialize(); return () => { generation.current++; };
  }, [user?.id, authReady, load]);
  const update = async (next: Workspace, undo = false) => {
    if (!ready || busy.current) return false;
    const parsed = workspaceSchema.parse(next); const token = generation.current; busy.current = true; setSaving(true); setError("");
    try {
      if (user) { const result = await save({ data: { settings: parsed, revision: revision.current } }); if (generation.current !== token) return false; revision.current = result.revision; }
      else localStorage.setItem("jarvis_workspace_guest", JSON.stringify(parsed));
      if (generation.current !== token) return false;
      previous.current = undo ? null : settings; setSettings(parsed); return true;
    } catch (e) { if (generation.current === token) setError(e instanceof Error ? e.message : "Não foi possível salvar."); return false; }
    finally { if (generation.current === token) { busy.current = false; setSaving(false); } }
  };
  return { settings, ready, saving, error, update, canUndo: Boolean(previous.current), undo: () => previous.current ? update(previous.current, true) : Promise.resolve(false) };
}
export type WorkspaceController = ReturnType<typeof useWorkspace>;