ALTER TABLE public.jarvis_runtime ADD COLUMN record_id uuid NOT NULL DEFAULT gen_random_uuid(), ADD COLUMN user_id uuid DEFAULT auth.uid();
ALTER TABLE public.jarvis_runtime DROP CONSTRAINT jarvis_runtime_pkey;
ALTER TABLE public.jarvis_runtime ADD PRIMARY KEY (record_id);
CREATE UNIQUE INDEX jarvis_runtime_global_unique ON public.jarvis_runtime (id) WHERE user_id IS NULL;
CREATE UNIQUE INDEX jarvis_runtime_user_unique ON public.jarvis_runtime (user_id) WHERE user_id IS NOT NULL;
REVOKE ALL ON public.jarvis_runtime FROM anon, authenticated;
GRANT SELECT ON public.jarvis_runtime TO authenticated;
GRANT INSERT (user_id, voice_rate, focus_layout) ON public.jarvis_runtime TO authenticated;
GRANT UPDATE (voice_rate, focus_layout) ON public.jarvis_runtime TO authenticated;
GRANT ALL ON public.jarvis_runtime TO service_role;
ALTER TABLE public.jarvis_runtime ENABLE ROW LEVEL SECURITY;
CREATE POLICY runtime_owner_read ON public.jarvis_runtime FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY runtime_owner_insert ON public.jarvis_runtime FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY runtime_owner_update ON public.jarvis_runtime FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.install_jarvis_update(p_update text, p_rollback boolean DEFAULT false)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE current_row public.jarvis_runtime; last_update public.jarvis_update_history; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Somente a conta autorizada pode instalar atualizações.' USING ERRCODE='42501'; END IF;
 IF p_update NOT IN ('voice-calm-v1','focus-layout-v1') THEN RAISE EXCEPTION 'Atualização não reconhecida.'; END IF;
 INSERT INTO public.jarvis_runtime(id,user_id) VALUES(true,NULL) ON CONFLICT DO NOTHING;
 SELECT * INTO current_row FROM public.jarvis_runtime WHERE id=true AND user_id IS NULL FOR UPDATE;
 IF p_rollback THEN
  SELECT * INTO last_update FROM public.jarvis_update_history ORDER BY created_at DESC,id DESC LIMIT 1;
  IF last_update.id IS NULL OR last_update.rolled_back OR last_update.patch_id<>p_update OR last_update.revision<>current_row.revision THEN RAISE EXCEPTION 'Só a última instalação pode ser desfeita.'; END IF;
  UPDATE public.jarvis_runtime SET voice_rate=last_update.before_rate,focus_layout=last_update.before_focus,revision=revision+1,updated_at=now() WHERE id=true AND user_id IS NULL;
  UPDATE public.jarvis_update_history SET rolled_back=true WHERE id=last_update.id;
 ELSE
  IF (p_update='voice-calm-v1' AND current_row.voice_rate=0.96) OR (p_update='focus-layout-v1' AND current_row.focus_layout) THEN RETURN to_jsonb(current_row); END IF;
  INSERT INTO public.jarvis_update_history(actor_id,patch_id,before_rate,before_focus,revision) VALUES(auth.uid(),p_update,current_row.voice_rate,current_row.focus_layout,current_row.revision+1);
  UPDATE public.jarvis_runtime SET voice_rate=CASE WHEN p_update='voice-calm-v1' THEN 0.96 ELSE voice_rate END,focus_layout=CASE WHEN p_update='focus-layout-v1' THEN true ELSE focus_layout END,revision=revision+1,updated_at=now() WHERE id=true AND user_id IS NULL;
 END IF;
 SELECT * INTO current_row FROM public.jarvis_runtime WHERE id=true AND user_id IS NULL;
 RETURN to_jsonb(current_row);
END $function$;