// Minimal Razorpay REST client + signature checks (no SDK needed).
const KEY_ID = Deno.env.get("RAZORPAY_KEY_ID")!;
const KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET")!;
const WEBHOOK_SECRET = Deno.env.get("RAZORPAY_WEBHOOK_SECRET") ?? "";
const API = "https://api.razorpay.com/v1";

export const razorpayKeyId = KEY_ID;

const auth = () => "Basic " + btoa(`${KEY_ID}:${KEY_SECRET}`);

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: auth(), "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`Razorpay ${path} → ${res.status}: ${JSON.stringify(body)}`);
  return body as T;
}

export type RazorpayOrder = { id: string; amount: number; currency: string; status: string };
export type RazorpayPayment = { id: string; order_id: string; amount: number; currency: string; status: string };

export function createOrder(amount: number, currency: string, receipt: string, notes: Record<string, string>) {
  return call<RazorpayOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({ amount, currency, receipt: receipt.slice(0, 40), notes }),
  });
}

export const fetchPayment = (id: string) => call<RazorpayPayment>(`/payments/${encodeURIComponent(id)}`);

export const capturePayment = (id: string, amount: number, currency: string) =>
  call<RazorpayPayment>(`/payments/${encodeURIComponent(id)}/capture`, {
    method: "POST",
    body: JSON.stringify({ amount, currency }),
  });

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time comparison so signatures can't be guessed byte by byte. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Checkout handler signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export async function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  return safeEqual(await hmacHex(KEY_SECRET, `${orderId}|${paymentId}`), signature ?? "");
}

/** Webhook signature: HMAC_SHA256(raw request body, webhook secret). */
export async function verifyWebhookSignature(rawBody: string, signature: string) {
  if (!WEBHOOK_SECRET) return false;
  return safeEqual(await hmacHex(WEBHOOK_SECRET, rawBody), signature ?? "");
}
