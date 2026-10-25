// POST { razorpay_order_id, razorpay_payment_id, razorpay_signature } — signed-in users only.
// Called by the browser right after Razorpay Checkout succeeds, for an instant
// "it's yours" — the webhook is the backup if the tab closes first.
import { admin, getUser } from "../_shared/supabase.ts";
import { cors, json } from "../_shared/http.ts";
import { capturePayment, fetchPayment, verifyCheckoutSignature } from "../_shared/razorpay.ts";
import { fulfillOrder } from "../_shared/fulfill.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const user = await getUser(req);
    if (!user) return json({ error: "Please sign in." }, 401);

    const body = await req.json().catch(() => ({}));
    const orderId = String(body.razorpay_order_id ?? "");
    const paymentId = String(body.razorpay_payment_id ?? "");
    const signature = String(body.razorpay_signature ?? "");

    // 1. The order must exist and belong to this user.
    const { data: order } = await admin
      .from("orders")
      .select("product_ids, amount_paise, currency, status")
      .eq("razorpay_order_id", orderId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!order) return json({ error: "Order not found." }, 404);
    if (order.status === "paid") return json({ ok: true, productIds: order.product_ids });

    // 2. Razorpay's signature proves this payment belongs to this order.
    if (!(await verifyCheckoutSignature(orderId, paymentId, signature))) {
      return json({ error: "Payment could not be verified." }, 400);
    }

    // 3. Ask Razorpay directly: right order, right amount, money captured.
    let payment = await fetchPayment(paymentId);
    if (payment.order_id !== orderId || payment.amount !== order.amount_paise) {
      return json({ error: "Payment details don't match this order." }, 400);
    }
    if (payment.status === "authorized") {
      payment = await capturePayment(paymentId, order.amount_paise, order.currency);
    }
    if (payment.status !== "captured") {
      return json({ error: "Payment isn't complete yet — you'll get an email as soon as it is." }, 202);
    }

    await fulfillOrder(orderId, paymentId, payment.amount);
    return json({ ok: true, productIds: order.product_ids });
  } catch (e) {
    console.error("[verify-payment]", e);
    return json({ error: "We couldn't confirm the payment yet — you'll get an email as soon as it's done." }, 500);
  }
});
