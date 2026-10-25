import type { Metadata } from "next";
import Link from "next/link";
import { ContactLines, LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `The terms for using ${site.brand} and buying its LUT packs and courses.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const { brand, legal } = site;
  return (
    <LegalPage title="Terms & Conditions" path="/terms">
      <p>
        These terms apply to {site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")} (the &ldquo;site&rdquo;) and to
        everything sold on it. The site and store are run by <strong>{legal.owner}</strong> under the name {brand}
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the site or buying from it, you agree to these terms.
      </p>

      <h2>1. What we sell</h2>
      <p>
        Digital products only: colour grading LUT packs (downloadable files) and online courses. Nothing physical is
        shipped. Each product page describes what is included and which software it works with — please check
        compatibility before you buy.
      </p>

      <h2>2. Your account</h2>
      <p>
        You need an account to buy. Give us a real email address and phone number, keep your password private, and
        don&rsquo;t share your account. You are responsible for purchases made from it. We may suspend accounts used
        for fraud or for sharing paid files.
      </p>

      <h2>3. Prices and payment</h2>
      <ul>
        <li>Prices are in Indian Rupees (INR). The amount shown at checkout is the amount you pay.</li>
        <li>Payments are processed by Razorpay. We never see or store your card, UPI or bank details.</li>
        <li>We may change prices at any time; a change never affects an order you have already paid for.</li>
        <li>An order is confirmed only after the payment is successful.</li>
      </ul>

      <h2>4. LUT licence</h2>
      <p>When you buy a LUT pack you get a personal, non-exclusive, non-transferable licence. You may:</p>
      <ul>
        <li>use the LUTs on your own personal and commercial projects (films, videos, photos, client work);</li>
        <li>install them on the computers you work on.</li>
      </ul>
      <p>You may not:</p>
      <ul>
        <li>resell, share, upload, give away or redistribute the files, in original or modified form;</li>
        <li>include them in another LUT pack, preset, template or product.</li>
      </ul>
      <p>The LUTs remain the intellectual property of {legal.owner}.</p>

      <h2>5. Courses</h2>
      <p>
        Course access is for the buyer only and may not be shared, recorded, downloaded (unless we provide a download)
        or republished. Course content is educational; results depend on your own work and equipment.
      </p>

      <h2>6. Refunds</h2>
      <p>
        Because digital products can&rsquo;t be returned, refunds follow our{" "}
        <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.
      </p>

      <h2>7. Site content</h2>
      <p>
        The films, stills, text and design on this site are owned by {legal.owner} or the respective artists and
        clients, and are shown as a portfolio. Don&rsquo;t copy or reuse them without written permission.
      </p>

      <h2>8. Liability</h2>
      <p>
        Products are provided &ldquo;as is&rdquo;. To the extent the law allows, our total liability for any claim
        about a purchase is limited to the amount you paid for that product. We are not liable for indirect losses,
        or for issues caused by your software, hardware or internet connection.
      </p>

      <h2>9. Changes</h2>
      <p>
        We may update these terms. The date at the top shows the latest version; the version in force when you
        bought applies to that purchase.
      </p>

      <h2>10. Law and disputes</h2>
      <p>
        These terms are governed by the laws of India. Disputes are subject to the courts at {legal.jurisdiction}.
        Please contact us first — most problems are solved with a message.
      </p>

      <h2>Contact</h2>
      <ContactLines />
    </LegalPage>
  );
}
