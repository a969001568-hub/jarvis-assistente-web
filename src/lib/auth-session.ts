import type { User } from '@supabase/supabase-js';

export type AuthState = { user: User | null; ready: boolean; error?: string };
type AuthClient = {
  getUser: () => Promise<{ data: { user: User | null }; error?: { name?: string } | null }>;
  onAuthStateChange: (callback: (event: string, session: { user: User } | null) => void) => { data: { subscription: { unsubscribe: () => void } } };
};
export const AUTH_UNAVAILABLE = 'Não foi possível verificar sua sessão. Tente entrar com Google novamente.';

/** Initialization can throw synchronously when deployment config is absent. */
export function observeAuth(getClient: () => AuthClient, update: (state: AuthState) => void, changed: (event: string) => void) {
  let active = true;
  let sessionChanged = false;
  let unsubscribe: (() => void) | undefined;
  const failed = (error?: unknown) => {
    if (!active || sessionChanged) return;
    const missing = typeof error === 'object' && error !== null && 'name' in error && error.name === 'AuthSessionMissingError';
    update(missing ? { user: null, ready: true } : { user: null, ready: true, error: AUTH_UNAVAILABLE });
  };
  try {
    const client = getClient();
    void client.getUser().then(({ data, error }) => {
      if (!active || sessionChanged) return;
      if (error && error.name !== 'AuthSessionMissingError') { failed(error); return; }
      update({ user: data.user, ready: true });
    }).catch(failed);
    const { data } = client.onAuthStateChange((event, session) => {
      if (!active) return;
      sessionChanged = true;
      update({ user: session?.user ?? null, ready: true });
      changed(event);
    });
    unsubscribe = () => data.subscription.unsubscribe();
  } catch (error) { failed(error); }
  return () => { active = false; unsubscribe?.(); };
}