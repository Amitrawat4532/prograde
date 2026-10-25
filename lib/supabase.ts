"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser-only Supabase. The SDK is code-split and only downloaded when it's
 * needed — a visitor who never signs in or buys never loads it and never makes
 * a request to Supabase.
 */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Publishable key (sb_publishable_…) — or the legacy anon key. Public by design; RLS protects the data.
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseEnabled = Boolean(URL && KEY);

let clientPromise: Promise<SupabaseClient> | null = null;

export function loadSupabase(): Promise<SupabaseClient> {
  if (!supabaseEnabled) return Promise.reject(new Error("Supabase is not configured"));
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(URL!, KEY!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" },
    }),
  );
  return clientPromise;
}

/**
 * Is there any sign of a session (a stored token, or an auth redirect in the
 * URL)? If not, we don't need the SDK on page load at all.
 */
export function mightHaveSession() {
  if (!supabaseEnabled || typeof window === "undefined") return false;
  try {
    if (/[?&#](code|access_token|error_description)=/.test(location.href)) return true;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? "";
      if (k.startsWith("sb-") && k.endsWith("-auth-token")) return true;
    }
  } catch {}
  return false;
}

/** Calls an Edge Function and turns any failure into an Error with a readable message. */
export async function callFunction<T>(client: SupabaseClient, name: string, body: object): Promise<T> {
  const { data, error } = await client.functions.invoke(name, { body: body as Record<string, unknown> });
  if (error) {
    let message = "Something went wrong. Please try again.";
    try {
      const ctx = (error as { context?: Response }).context;
      const parsed = ctx ? await ctx.json() : null;
      if (parsed?.error) message = parsed.error;
    } catch {}
    throw new Error(message);
  }
  return data as T;
}
