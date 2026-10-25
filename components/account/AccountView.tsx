"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SignInForm } from "@/components/auth/SignInForm";
import { courses, lutBundle, lutPacks } from "@/lib/content";
import { formatPrice, site } from "@/lib/site";

type OrderRow = {
  id: string;
  product_ids: string[];
  amount_paise: number;
  status: "created" | "paid" | "failed";
  created_at: string;
  razorpay_order_id: string;
};

/** Display info for a product id from the site content. */
function describe(id: string) {
  const lut = lutPacks.find((p) => p.slug === id);
  if (lut) return { name: `${lut.name} LUT pack`, kind: "lut" as const, image: lut.image, href: `/luts/${lut.slug}`, meta: `${lut.count} LUTs · .cube` };
  if (id === lutBundle.slug) return { name: lutBundle.name, kind: "bundle" as const, image: lutPacks[0].image, href: "/#luts", meta: `All ${lutBundle.count} LUTs` };
  const course = courses.find((c) => c.slug === id);
  if (course) return { name: course.title, kind: "course" as const, image: course.image, href: `/courses/${course.slug}`, meta: `${course.lessons} lessons · ${course.duration}` };
  return { name: id, kind: "lut" as const, image: lutPacks[0].image, href: "/", meta: "" };
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const inputCls =
  "w-full border-0 border-b border-line bg-transparent px-0 py-3 text-base text-ink placeholder:text-muted/70 focus:border-amber focus:outline-none";

export function AccountView() {
  const auth = useAuth();
  const { user, ready, enabled, owned, client } = auth;
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [files, setFiles] = useState<Record<string, string | null>>({});
  const [downloading, setDownloading] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(false);

  // Orders + file paths for what this user owns (RLS returns only their rows).
  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      const sb = await client();
      const ids = [...owned];
      const [o, p] = await Promise.all([
        sb
          .from("orders")
          .select("id, product_ids, amount_paise, status, created_at, razorpay_order_id")
          .neq("status", "created")
          .order("created_at", { ascending: false })
          .limit(50),
        ids.length ? sb.from("products").select("id, file_path").in("id", ids) : Promise.resolve({ data: [] }),
      ]);
      if (!alive) return;
      setOrders((o.data as OrderRow[]) ?? []);
      setFiles(Object.fromEntries(((p.data ?? []) as { id: string; file_path: string | null }[]).map((r) => [r.id, r.file_path])));
    })().catch(() => setOrders([]));
    return () => {
      alive = false;
    };
  }, [user, owned, client]);

  const download = async (productId: string) => {
    const path = files[productId];
    if (!path) return;
    setDownloading(productId);
    setNotice("");
    try {
      const sb = await auth.client();
      // Short-lived link, only creatable by an owner (storage RLS).
      const { data, error } = await sb.storage.from("luts").createSignedUrl(path, 120, { download: true });
      if (error || !data) throw error;
      window.location.assign(data.signedUrl);
    } catch {
      setNotice("That file isn't available right now — message us and we'll send it over.");
    } finally {
      setDownloading(null);
    }
  };

  const saveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const fd = new FormData(e.currentTarget);
    const sb = await auth.client();
    await sb
      .from("profiles")
      .update({ full_name: String(fd.get("full_name") ?? "").trim() || null, phone: String(fd.get("phone") ?? "").trim() || null })
      .eq("id", user.id);
    await auth.refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  /* ---------------------------------------------------------------- states */
  if (!enabled) {
    return (
      <Shell title="Account">
        <p className="max-w-md text-ink-2">
          Accounts are coming soon. For purchases or downloads, message{" "}
          <a href={site.social.instagramDm} className="link-u text-ink" target="_blank" rel="noreferrer">
            @{site.handle}
          </a>
          .
        </p>
      </Shell>
    );
  }

  if (!ready) {
    return (
      <Shell title="Account">
        <p className="meta text-muted">Loading…</p>
      </Shell>
    );
  }

  if (!user) {
    return (
      <Shell title="Sign in">
        <p className="mb-10 max-w-md text-ink-2">Your LUT downloads, courses and receipts — all in one place.</p>
        <div className="max-w-md">
          <SignInForm onDone={() => auth.sync()} />
        </div>
      </Shell>
    );
  }

  const library = [...auth.owned].map((id) => ({ id, ...describe(id) }));
  const luts = library.filter((x) => x.kind === "lut");
  const bundles = library.filter((x) => x.kind === "bundle");
  const enrolled = library.filter((x) => x.kind === "course");

  return (
    <Shell title="Your library">
      <div className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {notice && (
            <p role="alert" className="mb-6 border border-[#e08a7f]/40 p-4 text-sm text-[#e08a7f]">
              {notice}
            </p>
          )}

          {/* LUTs */}
          <section aria-labelledby="lib-luts">
            <h2 id="lib-luts" className="eyebrow mb-5">
              LUT packs {bundles.length > 0 && <span className="text-amber">· {bundles[0].name}</span>}
            </h2>
            {luts.length === 0 ? (
              <Empty text="No LUT packs yet." cta={{ href: "/#luts", label: "Browse the LUT store" }} />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2">
                {luts.map((x) => (
                  <li key={x.id} className="flex gap-4 border border-line p-3">
                    <div className="relative aspect-square w-20 shrink-0 overflow-hidden bg-panel">
                      <Image src={x.image.src} alt="" fill sizes="80px" quality={60} className="object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div>
                        <p className="truncate font-semibold uppercase tracking-[-0.01em]">{x.name}</p>
                        <p className="meta text-muted">{x.meta}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => download(x.id)}
                        disabled={!files[x.id] || downloading === x.id}
                        className="btn btn-amber h-10! self-start px-4! disabled:opacity-50"
                      >
                        {downloading === x.id ? "Preparing…" : "Download ↓"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Courses */}
          <section aria-labelledby="lib-courses" className="mt-14">
            <h2 id="lib-courses" className="eyebrow mb-5">
              Courses
            </h2>
            {enrolled.length === 0 ? (
              <Empty text="Not enrolled in a course yet." cta={{ href: "/#courses", label: "See the courses" }} />
            ) : (
              <ul className="border-t border-line">
                {enrolled.map((x) => (
                  <li key={x.id} className="flex items-center justify-between gap-4 border-b border-line py-4">
                    <div>
                      <p className="font-semibold uppercase">{x.name}</p>
                      <p className="meta text-muted">Enrolled — class details are sent to your email</p>
                    </div>
                    <Link href={x.href} className="meta link-u shrink-0 text-ink-2">
                      Details →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Orders */}
          <section aria-labelledby="lib-orders" className="mt-14">
            <h2 id="lib-orders" className="eyebrow mb-5">
              Purchase history
            </h2>
            {orders === null ? (
              <p className="meta text-muted">Loading…</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-ink-2">No purchases yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="meta text-muted">
                    <tr className="border-b border-line">
                      <th className="py-3 font-normal">Date</th>
                      <th className="py-3 font-normal">Item</th>
                      <th className="py-3 font-normal">Amount</th>
                      <th className="py-3 font-normal">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-line">
                        <td className="py-3 text-ink-2">{fmtDate(o.created_at)}</td>
                        <td className="py-3">{o.product_ids.map((id) => describe(id).name).join(", ")}</td>
                        <td className="py-3">{formatPrice(o.amount_paise / 100)}</td>
                        <td className={`meta py-3 ${o.status === "paid" ? "text-amber" : "text-[#e08a7f]"}`}>
                          {o.status === "paid" ? "Paid" : "Failed"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Profile */}
        <aside className="lg:col-span-4">
          <div className="border border-line p-6 lg:sticky lg:top-28">
            <h2 className="eyebrow mb-1">Your details</h2>
            <p className="mb-6 truncate text-sm text-ink-2">{user.email}</p>
            <form onSubmit={saveProfile} className="flex flex-col gap-5">
              <label className="flex flex-col gap-1">
                <span className="meta text-muted">Name</span>
                <input name="full_name" defaultValue={auth.profile?.full_name ?? ""} autoComplete="name" className={inputCls} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="meta text-muted">Phone / WhatsApp</span>
                <input name="phone" defaultValue={auth.profile?.phone ?? ""} type="tel" autoComplete="tel" className={inputCls} />
              </label>
              <button type="submit" className="btn justify-center">
                {saved ? "Saved ✓" : "Save details"}
              </button>
            </form>
            <PasswordForm />
            <button type="button" onClick={() => auth.signOut()} className="meta link-u mt-6 text-muted">
              Sign out
            </button>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

/**
 * Change password. Opens by itself when the visitor arrives from a reset-password
 * email (/account?reset=1 — Supabase has already signed them in from the link).
 */
function PasswordForm() {
  const { client } = useAuth();
  const [open, setOpen] = useState(() => typeof window !== "undefined" && new URLSearchParams(location.search).has("reset"));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget; // React clears currentTarget after the first await
    const password = String(new FormData(form).get("password") ?? "");
    if (password.length < 8) return setMsg({ ok: false, text: "Use at least 8 characters." });
    setBusy(true);
    setMsg(null);
    try {
      const sb = await client();
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw error;
      setMsg({ ok: true, text: "Password updated." });
      form.reset();
      if (location.search.includes("reset")) history.replaceState(null, "", "/account");
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Couldn't update the password." });
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="meta link-u mt-6 block text-muted">
        Change password
      </button>
    );
  }
  return (
    <form onSubmit={save} className="mt-8 flex flex-col gap-4 border-t border-line pt-6">
      <label className="flex flex-col gap-1">
        <span className="meta text-muted">New password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className={inputCls} placeholder="At least 8 characters" />
      </label>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-amber" : "text-[#e08a7f]"}`}>
          {msg.text}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn justify-center disabled:opacity-60">
        {busy ? "Saving…" : "Set password"}
      </button>
    </form>
  );
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="page-enter mx-auto min-h-svh max-w-[1600px] px-[var(--gutter)] pb-24 pt-32">
      <p className="eyebrow mb-4">{site.brand} account</p>
      <h1 className="display mb-12 text-[clamp(2.6rem,9vw,6rem)]">{title}</h1>
      {children}
    </section>
  );
}

function Empty({ text, cta }: { text: string; cta: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border border-dashed border-line p-5">
      <p className="text-sm text-ink-2">{text}</p>
      <Link href={cta.href} className="meta link-u text-amber">
        {cta.label} →
      </Link>
    </div>
  );
}
