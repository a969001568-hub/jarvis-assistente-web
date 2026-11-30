CREATE TABLE public.jarvis_workspaces (
 user_id uuid PRIMARY KEY,
 settings jsonb NOT NULL DEFAULT '{}'::jsonb,
 revision integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jarvis_workspaces TO authenticated;
GRANT ALL ON public.jarvis_workspaces TO service_role;
ALTER TABLE public.jarvis_workspaces ENABLE ROW LEVEL SECURITY;
CREATE POLICY workspace_owner_select ON public.jarvis_workspaces FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY workspace_owner_insert ON public.jarvis_workspaces FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY workspace_owner_update ON public.jarvis_workspaces FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY workspace_owner_delete ON public.jarvis_workspaces FOR DELETE TO authenticated USING (auth.uid() = user_id);