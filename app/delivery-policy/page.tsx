import type { Metadata } from "next";
import Link from "next/link";
import { ContactLines, LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description: `How ${site.brand} LUT packs and courses are delivered — instantly, online.`,
  alternates: { canonical: "/delivery-policy" },
};

export default function DeliveryPage() {
  return (
    <LegalPage title="Shipping & Delivery" path="/delivery-policy">
      <p>
        <strong>{site.brand} sells digital products only. Nothing is shipped</strong>, and there are no shipping
        charges.
      </p>

      <h2>How you receive your order</h2>
      <ul>
        <li>
          <strong>LUT packs</strong> — available to download from <Link href="/account">your account</Link> as soon as
          your payment succeeds.
        </li>
        <li>
          <strong>Courses</strong> — access details appear in your account and are emailed to you after payment.
        </li>
        <li>A receipt is sent to the email address on your account.</li>
      </ul>

      <h2>Delivery time</h2>
      <p>
        Usually instant. If your bank confirms the payment late, it can take up to a few minutes. If your purchase
        isn&rsquo;t in your account within 24 hours of a successful payment, contact us and we&rsquo;ll sort it out —
        or refund you, as described in our <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.
      </p>

      <h2>Re-downloading</h2>
      <p>
        Your purchases stay in your account, so you can download them again whenever you need to, on any device you
        sign in from.
      </p>

      <h2>Where we deliver</h2>
      <p>Anywhere — all you need is an internet connection and the email you signed up with.</p>

      <h2>Contact</h2>
      <ContactLines />
    </LegalPage>
  );
}
