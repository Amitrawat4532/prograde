"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { useCommerce } from "./Commerce";
import { warmRazorpay } from "@/lib/razorpay";
import { cart, useCart } from "@/lib/cart";
import { catalog } from "@/lib/catalog";

type Props = {
  /** Matches public.products.id (the slug in lib/content.ts). */
  productId: string;
  label?: string;
  className?: string;
};

/** Checkout this one product right away. Owners see "In your library" instead. */
export function BuyButton({ productId, label = "Buy now", className = "btn btn-amber" }: Props) {
  const { owned } = useAuth();
  const { checkout, busy } = useCommerce();
  const course = catalog[productId]?.kind === "course";

  if (owned.has(productId)) {
    return (
      <Link href="/account" className={className} data-cursor="Open">
        {course ? "Enrolled ✓" : "In your library"} <span className="arrow" aria-hidden>→</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => checkout([productId])}
      onPointerEnter={warmRazorpay}
      onFocus={warmRazorpay}
      disabled={busy}
      aria-busy={busy}
      className={`${className} disabled:opacity-70`}
      data-cursor="Buy"
    >
      {busy ? "Opening…" : label} <span className="arrow" aria-hidden>→</span>
    </button>
  );
}

/** Adds to the cart and opens it. Hidden for products the user already owns. */
export function AddToCartButton({ productId, className = "btn" }: { productId: string; className?: string }) {
  const { owned } = useAuth();
  const ids = useCart();
  const { openCart } = useCommerce();
  if (owned.has(productId)) return null;

  const inCart = ids.includes(productId);
  const covered = !inCart && ids.some((id) => catalog[id]?.includes.includes(productId));

  return (
    <button
      type="button"
      onClick={() => {
        if (!inCart && !covered) cart.add(productId);
        openCart();
      }}
      className={className}
      data-cursor="Cart"
      aria-label={inCart ? `${catalog[productId]?.name} is in your cart — view cart` : `Add ${catalog[productId]?.name} to cart`}
    >
      {inCart ? "In cart ✓" : covered ? "In bundle ✓" : "Add to cart"}
    </button>
  );
}

/** Nav button with the item count. */
export function CartButton({ className = "" }: { className?: string }) {
  const ids = useCart();
  const { openCart } = useCommerce();
  return (
    <button type="button" onClick={openCart} className={className} aria-label={`Cart, ${ids.length} item${ids.length === 1 ? "" : "s"}`}>
      Cart
      <span
        aria-hidden
        className={`ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.6rem] leading-none ${ids.length ? "bg-amber text-black" : "border border-line text-muted"}`}
      >
        {ids.length}
      </span>
    </button>
  );
}
