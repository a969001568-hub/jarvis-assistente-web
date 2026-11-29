DROP POLICY IF EXISTS public_runtime_read ON public.jarvis_runtime;
REVOKE SELECT ON public.jarvis_runtime FROM anon, authenticated;
INSERT INTO public.jarvis_runtime(id) VALUES (true) ON CONFLICT DO NOTHING;