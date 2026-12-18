// Thank-you email via Resend (https://resend.com). Skipped quietly if not configured.
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM = Deno.env.get("EMAIL_FROM") ?? "cinematicman <hello@cinematicman.in>";
const SITE_URL = (Deno.env.get("SITE_URL") ?? "https://cinematicman.in").replace(/\/$/, "");

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const rupees = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);

export async function sendThankYou(opts: {
  to: string;
  name: string | null;
  productName: string;
  kind: "lut" | "course" | "mixed";
  amountPaise: number;
  orderRef: string;
}) {
  if (!RESEND_API_KEY || !opts.to) return;
  const hi = opts.name ? `Hi ${esc(opts.name.split(" ")[0])},` : "Hi,";
  const isCourse = opts.kind === "course";
  const lutLine = "Your LUTs are ready to download from your library — they'll stay there for you to re-download any time.";
  const courseLine = "You're enrolled. Subodit will email you the class schedule and access details within 24 hours.";
  const next = opts.kind === "course" ? courseLine : opts.kind === "mixed" ? `${lutLine} ${courseLine}` : lutLine;
  const cta = `${SITE_URL}/account`;

  const html = `
  <div style="background:#050505;padding:40px 0;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#ece8e1">
    <div style="max-width:520px;margin:0 auto;padding:0 24px">
      <p style="letter-spacing:.25em;font-size:12px;color:#8a847b;margin:0 0 32px">cinematicman</p>
      <h1 style="font-size:28px;line-height:1.1;margin:0 0 20px;text-transform:uppercase;letter-spacing:-.02em">Thank you for your purchase.</h1>
      <p style="font-size:16px;line-height:1.6;color:#b9b3a9;margin:0 0 8px">${hi}</p>
      <p style="font-size:16px;line-height:1.6;color:#b9b3a9;margin:0 0 24px">${next}</p>
      <table style="width:100%;border-top:1px solid #2a2825;border-bottom:1px solid #2a2825;margin:0 0 28px;font-size:14px">
        <tr><td style="padding:14px 0;color:#8a847b;vertical-align:top">Items</td><td style="padding:14px 0;text-align:right">${esc(opts.productName)}</td></tr>
        <tr><td style="padding:0 0 14px;color:#8a847b">Paid</td><td style="padding:0 0 14px;text-align:right;color:#d9a45b">${rupees(opts.amountPaise)}</td></tr>
        <tr><td style="padding:0 0 14px;color:#8a847b">Order</td><td style="padding:0 0 14px;text-align:right;font-family:monospace">${esc(opts.orderRef)}</td></tr>
      </table>
      <a href="${cta}" style="display:inline-block;background:#d9a45b;color:#050505;text-decoration:none;padding:14px 22px;font-size:13px;letter-spacing:.18em;text-transform:uppercase">${isCourse ? "View your account" : "Download your LUTs"}</a>
      <p style="font-size:13px;line-height:1.6;color:#8a847b;margin:32px 0 0">Questions? Just reply to this email.</p>
    </div>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [opts.to],
      subject: isCourse ? `You're enrolled — ${opts.productName}` : `Your ${opts.productName} is ready`,
      html,
      text: `${hi}\n\n${next}\n\nItem: ${opts.productName}\nPaid: ${rupees(opts.amountPaise)}\nOrder: ${opts.orderRef}\n\n${cta}`,
    }),
  });
  if (!res.ok) console.error("[email] Resend failed", res.status, await res.text());
}
