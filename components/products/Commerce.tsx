"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { callFunction } from "@/lib/supabase";
import { loadRazorpay, openRazorpay, warmRazorpay, type RazorpaySuccess } from "@/lib/razorpay";
import { setSitePaused } from "@/lib/pause";
import { lockScroll } from "@/lib/scroll";
import { cart, useCart } from "@/lib/cart";
import { BUNDLE_ID, catalog } from "@/lib/catalog";
import { formatPrice, site, whatsappLink } from "@/lib/site";

type Order = {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  productName: string;
  productIds: string[];
  email?: string;
  alreadyOwned?: boolean;
};

type Phase = "idle" | "working" | "done" | "pending" | "error";

type CommerceContext = {
  /** Sign in if needed → one Razorpay order for these ids → verify → grant. */
  checkout: (ids: string[]) => Promise<void>;
  busy: boolean;
  openCart: () => void;
};

const Ctx = createContext<CommerceContext | null>(null);

export function useCommerce() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCommerce must be used inside <CommerceProvider>");
  return c;
}

export function CommerceProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState("");
  const [bought, setBought] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const status = useRef<HTMLDialogElement>(null);

  // Never keep things the user already owns in the cart.
  const { owned } = auth;
  useEffect(() => {
    if (owned.size) cart.removeMany(owned);
  }, [owned]);

  useEffect(() => {
    const d = status.current;
    if (d && (phase === "done" || phase === "pending" || phase === "error") && !d.open) d.showModal();
  }, [phase]);

  const checkout = useCallback(
    async (ids: string[]) => {
      if (!ids.length) return;
      if (!auth.enabled) {
        // Store not configured yet: hand the order to WhatsApp / Instagram.
        const lines = ids.map((id) => `• ${catalog[id]?.name} (${formatPrice(catalog[id]?.price ?? 0)})`);
        const text = `Hi! I'd like to buy:\n${lines.join("\n")}`;
        window.open(whatsappLink(text) ?? site.social.instagramDm, "_blank", "noopener");
        return;
      }
      setPhase("working");
      setMessage("");
      try {
        const user = await auth.requestSignIn();
        if (!user) return setPhase("idle");

        const sb = await auth.client();
        const [order] = await Promise.all([callFunction<Order>(sb, "create-order", { productIds: ids }), loadRazorpay()]);
        if (order.alreadyOwned) {
          await auth.refresh();
          cart.removeMany(ids);
          setMessage("You already own everything in this order — it's in your library.");
          setBought([]);
          return setPhase("done");
        }

        setSitePaused("checkout", true); // give the payment window the whole device
        const rz = openRazorpay({
          key: order.keyId,
          order_id: order.orderId,
          amount: order.amount,
          currency: order.currency,
          name: site.brand,
          description: order.productName,
          prefill: {
            email: order.email ?? user.email ?? undefined,
            name: auth.profile?.full_name ?? undefined,
            contact: auth.profile?.phone ?? undefined,
          },
          theme: { color: "#e3b04b", backdrop_color: "#050505" },
          modal: {
            confirm_close: true,
            ondismiss: () => {
              setSitePaused("checkout", false);
              setPhase((p) => (p === "working" ? "idle" : p));
            },
          },
          handler: async (res: RazorpaySuccess) => {
            setSitePaused("checkout", false);
            setBought(order.productIds);
            cart.removeMany(ids); // paid — even if confirmation is still pending
            try {
              const r = await callFunction<{ ok?: boolean; error?: string }>(sb, "verify-payment", res);
              await auth.refresh();
              if (r.ok) setPhase("done");
              else {
                setMessage(r.error ?? "");
                setPhase("pending");
              }
            } catch (e) {
              // Paid but not confirmed yet — the webhook will finish it.
              setMessage(e instanceof Error ? e.message : "");
              setPhase("pending");
            }
          },
        });
        rz.on("payment.failed", (r) => setMessage(r.error?.description ?? "The payment didn't go through."));
        setCartOpen(false);
        rz.open();
      } catch (e) {
        setSitePaused("checkout", false);
        setMessage(e instanceof Error ? e.message : "Something went wrong.");
        setPhase("error");
      }
    },
    [auth],
  );

  const closeStatus = () => {
    status.current?.close();
    setPhase("idle");
    setMessage("");
  };

  const allCourses = bought.length > 0 && bought.every((id) => catalog[id]?.kind === "course");
  const names = bought.map((id) => catalog[id]?.name).filter(Boolean).join(", ");

  return (
    <Ctx.Provider value={{ checkout, busy: phase === "working", openCart: () => setCartOpen(true) }}>
      {children}

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}

      {(phase === "done" || phase === "pending" || phase === "error") && (
        <dialog
          ref={status}
          onClose={() => setPhase("idle")}
          aria-labelledby="checkout-status-title"
          className="m-auto w-[min(92vw,460px)] border border-line bg-[#0a0a09] p-0 text-ink backdrop:bg-black/75"
        >
          <div className="flex flex-col gap-5 p-7">
            <p className={`meta ${phase === "error" ? "text-[#e08a7f]" : "text-amber"}`}>
              {phase === "done" ? "Payment successful" : phase === "pending" ? "Payment received" : "Checkout"}
            </p>
            <h2 id="checkout-status-title" className="text-2xl font-semibold uppercase leading-tight tracking-[-0.02em]">
              {phase === "done" ? (allCourses ? "You're enrolled." : "It's yours.") : phase === "pending" ? "Confirming your payment" : "That didn't work"}
            </h2>
            <p className="text-sm leading-relaxed text-ink-2">
              {phase === "done"
                ? message || `${names} ${bought.length > 1 ? "are" : "is"} in your library. A receipt is on its way to your email.`
                : phase === "pending"
                  ? message || "Your payment went through and is being confirmed. You'll get an email in a minute, and it'll appear in your library."
                  : message || "Please try again."}
            </p>
            <div className="flex flex-wrap gap-2">
              {phase !== "error" && (
                <Link href="/account" className="btn btn-amber justify-center" onClick={closeStatus}>
                  {allCourses ? "Go to my account" : "Download now"} →
                </Link>
              )}
              <button type="button" onClick={closeStatus} className="btn justify-center">
                {phase === "error" ? "OK" : "Keep browsing"}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </Ctx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Cart drawer                                                          */
/* ------------------------------------------------------------------ */

function CartDrawer({ onClose }: { onClose: () => void }) {
  const ids = useCart();
  const { checkout, busy } = useCommerce();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    lockScroll(true);
    return () => lockScroll(false);
  }, []);

  const dismiss = () => {
    ref.current?.close();
    onClose();
  };

  const lines = ids.map((id) => catalog[id]).filter(Boolean);
  const total = lines.reduce((s, i) => s + i.price, 0);
  const was = lines.reduce((s, i) => s + (i.compareAt ?? i.price), 0);
  const bundle = catalog[BUNDLE_ID];
  const packs = lines.filter((i) => i.kind === "lut");
  const packTotal = packs.reduce((s, i) => s + i.price, 0);
  const offerBundle = !ids.includes(BUNDLE_ID) && packs.length >= 2 && bundle;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      aria-labelledby="cart-title"
      className="m-0 ml-auto h-full max-h-none w-full max-w-md overflow-hidden border-l border-line bg-[#0a0a09] p-0 text-ink backdrop:bg-black/70 open:animate-[sheet_0.7s_var(--ease-out)]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-8">
          <h2 id="cart-title" className="text-xl font-semibold uppercase tracking-[-0.02em]">
            Your cart <span className="meta text-muted">({lines.length})</span>
          </h2>
          <button type="button" onClick={dismiss} className="btn-close">
            Close <span aria-hidden>✕</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center gap-4">
              <p className="text-ink-2">Your cart is empty.</p>
              <Link href="/#luts" onClick={dismiss} className="btn btn-amber">
                Browse LUTs →
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {lines.map((i) => (
                <li key={i.id} className="flex gap-4 border-b border-line pb-4">
                  <div className="relative aspect-square w-16 shrink-0 overflow-hidden bg-panel">
                    <Image src={i.image.src} alt="" fill sizes="64px" quality={55} className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={i.href} onClick={dismiss} className="link-u block truncate font-semibold uppercase tracking-[-0.01em]">
                      {i.name}
                    </Link>
                    <p className="meta mt-1 text-muted">{i.meta}</p>
                    <button type="button" onClick={() => cart.remove(i.id)} className="meta link-u mt-2 text-muted hover:text-ink">
                      Remove
                    </button>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="block font-semibold">{formatPrice(i.price)}</span>
                    {i.compareAt && <s className="meta text-muted">{formatPrice(i.compareAt)}</s>}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {offerBundle && (
            <div className="mt-6 border border-amber/40 p-4">
              <p className="meta text-amber">Better deal</p>
              <p className="mt-2 text-sm text-ink-2">
                All {bundle.includes.length} packs in <span className="text-ink">{bundle.name}</span> for {formatPrice(bundle.price)}
                {packTotal < bundle.price
                  ? ` — just ${formatPrice(bundle.price - packTotal)} more than these ${packs.length} packs.`
                  : ` — less than these ${packs.length} packs.`}
              </p>
              <button type="button" onClick={() => cart.add(BUNDLE_ID)} className="btn mt-3 h-10! px-4!">
                Switch to the bundle
              </button>
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-line px-6 py-5 sm:px-8">
            <p className="flex items-baseline justify-between">
              <span className="meta text-muted">Total</span>
              <span className="text-2xl font-semibold tracking-[-0.02em]">{formatPrice(total)}</span>
            </p>
            {was > total && <p className="meta mt-1 text-right text-amber">You save {formatPrice(was - total)}</p>}
            <button
              type="button"
              onClick={() => checkout(ids)}
              onPointerEnter={warmRazorpay}
              disabled={busy}
              className="btn btn-amber mt-4 w-full justify-center disabled:opacity-60"
            >
              {busy ? "Opening…" : `Checkout · ${formatPrice(total)}`} <span className="arrow" aria-hidden>→</span>
            </button>
            <p className="meta mt-3 text-center text-muted">Secure payment by Razorpay · Instant download</p>
            <p className="mt-2 text-center text-xs text-muted">
              By paying you agree to the{" "}
              <Link href="/terms" onClick={dismiss} className="link-u text-ink-2">Terms</Link> and{" "}
              <Link href="/refund-policy" onClick={dismiss} className="link-u text-ink-2">Refund Policy</Link>.
            </p>
          </div>
        )}
      </div>
    </dialog>
  );
}
