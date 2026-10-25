// Razorpay → this function (no user JWT; deployed with verify_jwt = false).
// Every request is authenticated by the X-Razorpay-Signature HMAC instead.
// Subscribe in the Razorpay dashboard to: payment.captured, order.paid, payment.failed
import { admin } from "../_shared/supabase.ts";
import { verifyWebhookSignature } from "../_shared/razorpay.ts";
import { fulfillOrder } from "../_shared/fulfill.ts";

type PaymentEntity = { id: string; order_id: string; amount: number; status: string };

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const raw = await req.text();
  if (!(await verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? ""))) {
    return new Response("Invalid signature", { status: 401 });
  }

  try {
    const event = JSON.parse(raw);
    const payment: PaymentEntity | undefined = event?.payload?.payment?.entity;

    switch (event?.event) {
      case "payment.captured":
      case "order.paid":
        if (payment?.order_id && payment.status === "captured") {
          await fulfillOrder(payment.order_id, payment.id, payment.amount);
        }
        break;
      case "payment.failed":
        if (payment?.order_id) {
          await admin
            .from("orders")
            .update({ status: "failed", razorpay_payment_id: payment.id })
            .eq("razorpay_order_id", payment.order_id)
            .eq("status", "created");
        }
        break;
    }
    return new Response("ok");
  } catch (e) {
    console.error("[razorpay-webhook]", e);
    // 500 → Razorpay retries later; fulfilment is idempotent so retries are safe.
    return new Response("error", { status: 500 });
  }
});
