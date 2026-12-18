"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { loadSupabase, mightHaveSession, supabaseEnabled } from "@/lib/supabase";
import { lockScroll } from "@/lib/scroll";
import { SignInForm } from "./SignInForm";

export type Profile = { email: string | null; full_name: string | null; phone: string | null };

type AuthContext = {
  /** Supabase env vars are present. */
  enabled: boolean;
  /** Initial session check finished. */
  ready: boolean;
  user: User | null;
  profile: Profile | null;
  /** Product ids this user owns (bundles expanded). */
  owned: Set<string>;
  /** Opens the sign-in sheet; resolves with the user, or null if dismissed. */
  requestSignIn: () => Promise<User | null>;
  /** Re-reads purchases + profile (after a payment, a profile edit…). */
  refresh: () => Promise<void>;
  /** Picks up a session created elsewhere on the page (e.g. an inline sign-in form). */
  sync: () => Promise<void>;
  signOut: () => Promise<void>;
  client: () => Promise<SupabaseClient>;
};

const Ctx = createContext<AuthContext | null>(null);

/** Profile + owned product ids for a user (RLS limits both to their own rows). */
async function fetchUserData(u: User) {
  const sb = await loadSupabase();
  const [p, o] = await Promise.all([
    sb.from("profiles").select("email, full_name, phone").eq("id", u.id).maybeSingle(),
    sb.from("purchases").select("product_id"),
  ]);
  return {
    uid: u.id,
    profile: (p.data as Profile | null) ?? null,
    owned: new Set((o.data ?? []).map((r: { product_id: string }) => r.product_id)),
  };
}
const EMPTY: Set<string> = new Set();

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/**
 * Session state for the whole site. Anonymous visitors cost nothing: the SDK
 * is only loaded if a session may exist, or when they choose to sign in / buy.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!supabaseEnabled);
  const [user, setUser] = useState<User | null>(null);
  // Keyed by user id, so signing out (or switching user) clears it without an extra effect.
  const [data, setData] = useState<{ uid: string; profile: Profile | null; owned: Set<string> } | null>(null);
  const mine = user && data?.uid === user.id ? data : null;
  const profile = mine?.profile ?? null;
  const owned = mine?.owned ?? EMPTY;
  const [sheet, setSheet] = useState(false);
  const resolver = useRef<((u: User | null) => void) | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const subscribed = useRef(false);

  /** Loads the SDK, subscribes to auth changes once, and returns the current user. */
  const attach = useCallback(async () => {
    const sb = await loadSupabase();
    if (!subscribed.current) {
      subscribed.current = true;
      // Only set state here — calling other Supabase methods inside this callback can deadlock.
      sb.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    }
    const { data } = await sb.auth.getSession();
    return data.session?.user ?? null;
  }, []);

  // On load: only touch Supabase if a session might exist.
  useEffect(() => {
    if (!supabaseEnabled) return;
    (mightHaveSession() ? attach() : Promise.resolve(null))
      .then((u) => setUser(u))
      .catch(() => {})
      .finally(() => setReady(true));
  }, [attach]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    fetchUserData(user)
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  // Sign-in sheet
  useEffect(() => {
    const d = dialog.current;
    if (!d || !sheet) return;
    if (!d.open) d.showModal();
    lockScroll(true);
    return () => lockScroll(false);
  }, [sheet]);

  const finish = useCallback((u: User | null) => {
    resolver.current?.(u);
    resolver.current = null;
    setSheet(false);
    dialog.current?.close();
  }, []);

  const requestSignIn = useCallback(async () => {
    if (!supabaseEnabled) return null;
    const current = await attach();
    if (current) {
      setUser(current);
      return current;
    }
    setSheet(true);
    return new Promise<User | null>((resolve) => {
      resolver.current = resolve;
    });
  }, [attach]);

  const refresh = useCallback(async () => {
    if (user) setData(await fetchUserData(user));
  }, [user]);

  const signOut = useCallback(async () => {
    const sb = await loadSupabase();
    await sb.auth.signOut();
    setUser(null);
  }, []);

  const value: AuthContext = {
    enabled: supabaseEnabled,
    ready,
    user,
    profile,
    owned,
    requestSignIn,
    refresh,
    sync: async () => {
      setUser(await attach());
    },
    signOut,
    client: loadSupabase,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      {sheet && (
        <dialog
          ref={dialog}
          onClose={() => finish(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) finish(null);
          }}
          aria-labelledby="signin-title"
          className="m-0 ml-auto h-full max-h-none w-full max-w-md overflow-y-auto border-l border-line bg-[#0a0a09] p-0 text-ink backdrop:bg-black/70 open:animate-[sheet_0.7s_var(--ease-out)]"
        >
          <div className="flex min-h-full flex-col px-6 pb-10 pt-6 sm:px-10">
            <div className="mb-12 flex items-center justify-between">
              <p className="meta text-muted">cinematicman account</p>
              {/* Reset state directly — don't depend on the async `close` event alone */}
              <button type="button" onClick={() => finish(null)} className="btn-close">
                Close <span aria-hidden>✕</span>
              </button>
            </div>
            <h2 id="signin-title" className="display text-[clamp(2.2rem,8vw,3.2rem)]">
              Sign in
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-2">
              New here? Create an account in seconds — your purchases and downloads stay in your library.
            </p>
            <div className="mt-10">
              <SignInForm onDone={(u) => finish(u)} />
            </div>
          </div>
        </dialog>
      )}
    </Ctx.Provider>
  );
}
