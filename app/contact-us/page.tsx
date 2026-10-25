import type { Metadata } from "next";
import Link from "next/link";
import { ContactLines, LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${site.brand} — ${site.name}, for orders, support and bookings.`,
  alternates: { canonical: "/contact-us" },
};

export default function ContactUsPage() {
  const { brand, legal } = site;
  return (
    <LegalPage title="Contact Us" path="/contact-us">
      <p>
        {brand} is run by <strong>{legal.owner}</strong>, {site.basedIn}.
      </p>

      <h2>Orders and support</h2>
      <p>
        For anything about a purchase — downloads, course access, payments or refunds — reach us on any of these. We
        reply within 2 working days (usually much sooner).
      </p>
      <ContactLines />
      <p>Please include the email on your account and the order date so we can find your order quickly.</p>

      <h2>Shoots and collaborations</h2>
      <p>
        For music videos, brand films and commercials, use the <Link href="/#contact">booking form</Link> on the home
        page.
      </p>
    </LegalPage>
  );
}
