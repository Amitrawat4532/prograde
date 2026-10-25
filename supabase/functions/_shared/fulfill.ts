import { admin } from "./supabase.ts";
import { sendThankYou } from "./email.ts";

/**
 * Marks a Razorpay order paid, grants every product in it (and each bundle's
 * contents) and sends one thank-you email listing them.
 *
 * Idempotent: both the browser (verify-payment) and Razorpay (webhook) call
 * this. The `status <> 'paid'` filter makes the UPDATE a compare-and-set, so
 * exactly one caller "wins" and only that one grants + emails.
 */
export async function fulfillOrder(razorpayOrderId: string, paymentId: string, amountPaise: number) {
  const { data: order, error } = await admin
    .from("orders")
    .update({ status: "paid", razorpay_payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("razorpay_order_id", razorpayOrderId)
    .eq("amount_paise", amountPaise) // the amount actually paid must match what we charged
    .neq("status", "paid")
    .select("id, user_id, product_ids, amount_paise")
    .maybeSingle();
  if (error) throw error;
  if (!order) return { granted: false as const };

  const { data: products, error: pErr } = await admin
    .from("products")
    .select("id, name, kind, includes")
    .in("id", order.product_ids);
  if (pErr) throw pErr;
  const list = (products ?? []) as { id: string; name: string; kind: "lut" | "bundle" | "course"; includes: string[] }[];

  const ids = [...new Set(list.flatMap((p) => [p.id, ...(p.includes ?? [])]))];
  const { error: gErr } = await admin
    .from("purchases")
    .upsert(
      ids.map((product_id) => ({ user_id: order.user_id, product_id, order_id: order.id })),
      { onConflict: "user_id,product_id", ignoreDuplicates: true },
    );
  if (gErr) throw gErr;

  // The email must never undo a successful grant.
  try {
    const [{ data: u }, { data: profile }] = await Promise.all([
      admin.auth.admin.getUserById(order.user_id),
      admin.from("profiles").select("full_name").eq("id", order.user_id).maybeSingle(),
    ]);
    await sendThankYou({
      to: u.user?.email ?? "",
      name: profile?.full_name ?? null,
      productName: list.map((p) => p.name).join(", "),
      kind: list.every((p) => p.kind === "course") ? "course" : list.some((p) => p.kind === "course") ? "mixed" : "lut",
      amountPaise: order.amount_paise,
      orderRef: razorpayOrderId,
    });
  } catch (e) {
    console.error("[fulfill] email failed", e);
  }

  return { granted: true as const, productIds: ids };
}
