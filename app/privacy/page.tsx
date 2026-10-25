import type { Metadata } from "next";
import { ContactLines, LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `What personal data ${site.brand} collects, why, and how to control it.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const { brand, legal } = site;
  return (
    <LegalPage title="Privacy Policy" path="/privacy">
      <p>
        This policy explains what personal data {brand} (run by <strong>{legal.owner}</strong>) collects when you use
        this site, why, and what you can do about it. We collect as little as we can.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account details</strong> — your name, email address, phone / WhatsApp number and a password (stored
          only as a secure hash).
        </li>
        <li>
          <strong>Orders</strong> — what you bought, the amount, the date, and the Razorpay order and payment IDs.
        </li>
        <li>
          <strong>Enquiries</strong> — the booking and contact forms don&rsquo;t send anything to our servers. They open
          WhatsApp (or email / Instagram) with your message, and what you send there is covered by that app&rsquo;s
          policy.
        </li>
      </ul>
      <p>
        We do <strong>not</strong> see or store your card, UPI or bank details — Razorpay handles payment information
        directly.
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>to create your account and keep you signed in;</li>
        <li>to process payments, deliver your downloads and courses, and keep your purchase history;</li>
        <li>to send receipts and service emails (for example, password resets);</li>
        <li>to answer you when you contact us;</li>
        <li>to meet legal, tax and accounting obligations, and to prevent fraud.</li>
      </ul>
      <p>We don&rsquo;t sell your data, and we don&rsquo;t send marketing messages unless you ask for them.</p>

      <h2>Who processes it for us</h2>
      <ul>
        <li><strong>Supabase</strong> — accounts, database and file storage;</li>
        <li><strong>Razorpay</strong> — payments;</li>
        <li><strong>Resend</strong> — receipt and account emails;</li>
        <li><strong>Vercel</strong> — website hosting;</li>
        <li>
          <strong>YouTube</strong> — films play from YouTube&rsquo;s privacy-enhanced mode, and only load after you
          press play.
        </li>
      </ul>
      <p>These providers may store data outside India, under their own security and privacy commitments.</p>

      <h2>Cookies and local storage</h2>
      <p>
        We don&rsquo;t use advertising or tracking cookies. Your browser stores your sign-in session and your cart
        locally so they survive a page reload. Clearing your browser data removes them.
      </p>

      <h2>How long we keep it</h2>
      <p>
        Account data stays while your account is open. Order records are kept for as long as Indian tax and accounting
        law requires, even if you close your account.
      </p>

      <h2>Your rights</h2>
      <p>
        You can see and edit your name and phone number on your account page. You can also ask us to give you a copy
        of your data, correct it, or delete your account, in line with the Digital Personal Data Protection Act, 2023.
        Contact us using the details below and we&rsquo;ll respond within 30 days.
      </p>

      <h2>Security</h2>
      <p>
        Data is sent over encrypted connections, access to your records is restricted to your own account, and paid
        files are delivered through short-lived private links.
      </p>

      <h2>Children</h2>
      <p>This site is not meant for children under 18. Buyers under 18 should purchase with a parent or guardian.</p>

      <h2>Changes</h2>
      <p>If we change this policy we&rsquo;ll update the date at the top of this page.</p>

      <h2>Contact / grievances</h2>
      <ContactLines />
    </LegalPage>
  );
}
