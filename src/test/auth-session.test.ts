import { describe, it, expect, vi } from 'vitest';
import { AUTH_UNAVAILABLE, observeAuth } from '@/lib/auth-session';
import type { User } from '@supabase/supabase-js';

describe('auth initialization recovery', () => {
  it('keeps the app usable when client configuration is missing', () => {
    const update = vi.fn();
    const stop = observeAuth(() => { throw new Error('Missing configuration'); }, update, vi.fn());
    expect(update).toHaveBeenCalledWith({user:null,ready:true,error:AUTH_UNAVAILABLE});
    expect(() => stop()).not.toThrow();
  });
  it('handles rejected initial session reads without an unhandled rejection', async () => {
    const update = vi.fn(); const unsubscribe = vi.fn();
    const stop = observeAuth(() => ({ getUser: () => Promise.reject(new Error('Network')), onAuthStateChange: () => ({data:{subscription:{unsubscribe}}}) }), update, vi.fn());
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(update).toHaveBeenCalledWith({user:null,ready:true,error:AUTH_UNAVAILABLE});
    stop(); expect(unsubscribe).toHaveBeenCalledOnce();
  });
  it('treats a visitor with no session as signed out, not as a service failure', async () => {
    const update = vi.fn();
    observeAuth(() => ({getUser: async () => ({data:{user:null},error:{name:'AuthSessionMissingError'}}),onAuthStateChange: () => ({data:{subscription:{unsubscribe:vi.fn()}}})}), update, vi.fn());
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(update).toHaveBeenLastCalledWith({user:null,ready:true});
  });
  it('does not overwrite a successful sign-in with a late failed initial read', async () => {
    const update = vi.fn(); let fail: ((error: Error) => void) | undefined;
    const user = {id:'signed-in-user'} as User;
    observeAuth(() => ({getUser: () => new Promise((_resolve,reject) => {fail=reject;}),onAuthStateChange: (callback) => {callback('SIGNED_IN',{user});return {data:{subscription:{unsubscribe:vi.fn()}}};}}),update,vi.fn());
    fail?.(new Error('Network'));
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(update).toHaveBeenLastCalledWith({user,ready:true});
    expect(update).toHaveBeenCalledTimes(1);
  });
});