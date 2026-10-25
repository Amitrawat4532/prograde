"use client";

import { useId, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { loadSupabase } from "@/lib/supabase";
import { phoneOk } from "@/components/ui/InquiryForm";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;

const inputCls =
  "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-base text-ink placeholder:text-muted/70 focus:border-amber focus:outline-none";

type Mode = "signin" | "signup" | "forgot";

/** Supabase's messages → something a buyer understands. */
function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email or password is incorrect.";
  if (m.includes("already registered") || m.includes("already been registered")) return "You already have an account — sign in instead.";
  if (m.includes("password should be")) return `Use at least ${MIN_PASSWORD} characters for your password.`;
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts — please wait a minute and try again.";
  if (m.includes("fetch")) return "Couldn't reach the server. Check your connection.";
  return message;
}

/**
 * Email + password. Sign-up signs the user straight in (email confirmation is
 * off in Supabase), so a checkout continues right where it was.
 */
export function SignInForm({ onDone }: { onDone: (user: User) => void }) {
  const uid = useId();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const switchTo = (m: Mode) => {
    setMode(m);
    setError("");
    setNotice("");
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();

    if (!EMAIL_RE.test(email)) return setError("That email doesn't look right.");
    if (mode === "signup" && !phoneOk(phone)) return setError("Add a phone / WhatsApp number (10+ digits).");
    if (mode !== "forgot" && password.length < (mode === "signup" ? MIN_PASSWORD : 1)) {
      return setError(mode === "signup" ? `Use at least ${MIN_PASSWORD} characters for your password.` : "Enter your password.");
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const sb = await loadSupabase();
      if (mode === "signin") {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error || !data.user) throw error ?? new Error("Sign-in failed");
        onDone(data.user);
      } else if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { data: { full_name: name || undefined, phone } },
        });
        if (error) throw error;
        // Supabase returns a fake user with no identities for an email that's already taken.
        if (data.user && data.user.identities?.length === 0) throw new Error("already registered");
        if (data.session && data.user) {
          // Save the number to the profile (users may edit their own name/phone under RLS).
          await sb.from("profiles").update({ full_name: name || null, phone }).eq("id", data.user.id);
          onDone(data.user);
        }
        else setNotice("Account created — check your email to confirm it, then sign in.");
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/account?reset=1` });
        if (error) throw error;
        setNotice("If that email has an account, a reset link is on its way. It can take a minute — check spam too.");
      }
    } catch (err) {
      setError(friendly(err instanceof Error ? err.message : "Something went wrong."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {mode !== "forgot" && (
        <div role="tablist" aria-label="Account" className="grid grid-cols-2 border border-line">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchTo(m)}
              className="meta h-11 text-muted transition-colors aria-selected:bg-ink aria-selected:text-black"
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} className="flex flex-col gap-6" noValidate key={mode}>
        {mode === "forgot" && (
          <p className="text-sm leading-relaxed text-ink-2">Enter your email and we&rsquo;ll send you a link to set a new password.</p>
        )}
        {mode === "signup" && (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${uid}-name`} className="eyebrow">
              Name
            </label>
            <input id={`${uid}-name`} name="name" autoComplete="name" className={inputCls} />
          </div>
        )}
        {mode === "signup" && (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${uid}-phone`} className="eyebrow">
              Phone / WhatsApp
            </label>
            <input
              id={`${uid}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              placeholder="+91 98765 43210"
              className={inputCls}
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor={`${uid}-email`} className="eyebrow">
            Email
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            className={inputCls}
            placeholder="you@example.com"
          />
        </div>
        {mode !== "forgot" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor={`${uid}-password`} className="eyebrow">
                Password
              </label>
              {mode === "signin" && (
                <button type="button" onClick={() => switchTo("forgot")} className="meta link-u text-muted hover:text-ink">
                  Forgot?
                </button>
              )}
            </div>
            <input
              id={`${uid}-password`}
              name="password"
              type="password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={mode === "signup" ? MIN_PASSWORD : undefined}
              required
              className={inputCls}
              placeholder={mode === "signup" ? `At least ${MIN_PASSWORD} characters` : undefined}
            />
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-[#e08a7f]">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm text-amber">
            {notice}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-amber justify-center disabled:opacity-60">
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}{" "}
          <span className="arrow" aria-hidden>
            →
          </span>
        </button>

        {mode === "forgot" && (
          <button type="button" onClick={() => switchTo("signin")} className="meta link-u self-start text-muted">
            ← Back to sign in
          </button>
        )}
      </form>
    </div>
  );
}
