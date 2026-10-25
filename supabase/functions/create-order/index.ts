// POST { productIds: string[] } — signed-in users only. (A single { productId } is accepted too.)
// One Razorpay order for the whole cart. The total is computed here from
// public.products — never from the browser — after dropping anything the user
// already owns and any pack that a bundle in the same cart already includes.
import { admin, getUser } from "../_shared/supabase.ts";
import { cors, json } from "../_shared/http.ts";
import { createOrder, razorpayKeyId } from "../_shared/razorpay.ts";

type Product = { id: string; name: string; kind: string; price_paise: number; currency: string; includes: string[] };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const user = await getUser(req);
    if (!user) return json({ error: "Please sign in to buy." }, 401);

    const body = await req.json().catch(() => ({}));
    const raw: unknown[] = Array.isArray(body.productIds) ? body.productIds : body.productId ? [body.productId] : [];
    const requested = [...new Set(raw.filter((x): x is string => typeof x === "string"))].slice(0, 20);
    if (!requested.length) return json({ error: "Your cart is empty." }, 400);

    const { data: rows } = await admin
      .from("products")
      .select("id, name, kind, price_paise, currency, includes")
      .in("id", requested)
      .eq("active", true);
    const products = (rows ?? []) as Product[];
    if (products.length !== requested.length) return json({ error: "Something in your cart isn't available any more." }, 404);

    const { data: ownedRows } = await admin.from("purchases").select("product_id").eq("user_id", user.id);
    const owned = new Set((ownedRows ?? []).map((r: { product_id: string }) => r.product_id));
    const coveredByBundle = new Set(products.flatMap((p) => p.includes ?? []));

    const toBuy = products.filter((p) => !owned.has(p.id) && !coveredByBundle.has(p.id));
    if (!toBuy.length) return json({ alreadyOwned: true });

    const currency = toBuy[0].currency;
    const amount = toBuy.reduce((sum, p) => sum + p.price_paise, 0);
    const ids = toBuy.map((p) => p.id);

    const rp = await createOrder(amount, currency, `pg_${Date.now().toString(36)}_${ids.length}`, {
      user_id: user.id,
      product_ids: ids.join(",").slice(0, 250),
    });

    const { error } = await admin.from("orders").insert({
      user_id: user.id,
      product_ids: ids,
      amount_paise: amount,
      currency,
      razorpay_order_id: rp.id,
    });
    if (error) throw error;

    return json({
      orderId: rp.id,
      amount: rp.amount,
      currency: rp.currency,
      keyId: razorpayKeyId,
      productIds: ids,
      productName: toBuy.length === 1 ? toBuy[0].name : `${toBuy.length} items — ${toBuy.map((p) => p.name).join(", ")}`,
      skipped: requested.filter((id) => !ids.includes(id)),
      email: user.email,
    });
  } catch (e) {
    console.error("[create-order]", e);
    return json({ error: "Couldn't start checkout. Please try again." }, 500);
  }
});
