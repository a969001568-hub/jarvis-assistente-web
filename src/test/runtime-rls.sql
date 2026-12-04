-- Run against PostgreSQL with a privileged test connection. All fixtures roll back.
BEGIN;
INSERT INTO public.jarvis_runtime(user_id,voice_rate,focus_layout) VALUES
 ('11111111-1111-4111-8111-111111111111',0.95,false),
 ('22222222-2222-4222-8222-222222222222',1.02,false);
SET LOCAL ROLE anon;
DO $$ BEGIN
 BEGIN
  PERFORM * FROM public.jarvis_runtime;
  RAISE EXCEPTION 'Anonymous SELECT unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  UPDATE public.jarvis_runtime SET focus_layout=true;
  RAISE EXCEPTION 'Anonymous UPDATE unexpectedly succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
DO $$ DECLARE n integer; BEGIN
 SELECT count(*) INTO n FROM public.jarvis_runtime;
 IF n<>1 THEN RAISE EXCEPTION 'User A must see exactly its own row, saw %',n; END IF;
 UPDATE public.jarvis_runtime SET focus_layout=true WHERE user_id='11111111-1111-4111-8111-111111111111';
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>1 THEN RAISE EXCEPTION 'Owner update denied'; END IF;
 UPDATE public.jarvis_runtime SET voice_rate=0.90 WHERE user_id='22222222-2222-4222-8222-222222222222';
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>0 THEN RAISE EXCEPTION 'Cross-user update succeeded'; END IF;
 BEGIN
  INSERT INTO public.jarvis_runtime(user_id,voice_rate) VALUES ('33333333-3333-4333-8333-333333333333',1);
  RAISE EXCEPTION 'Cross-user insert succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
DO $$ DECLARE n integer; r numeric; BEGIN
 SELECT count(*),min(voice_rate) INTO n,r FROM public.jarvis_runtime;
 IF n<>1 OR r<>1.02 THEN RAISE EXCEPTION 'User B isolation failed'; END IF;
 UPDATE public.jarvis_runtime SET focus_layout=true WHERE user_id='11111111-1111-4111-8111-111111111111';
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>0 THEN RAISE EXCEPTION 'Reverse cross-user update succeeded'; END IF;
END $$;
ROLLBACK;