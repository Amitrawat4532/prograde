import type { Metadata } from "next";
import { ContactLines, LegalPage } from "@/components/legal/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description: `When ${site.brand} refunds LUT pack and course purchases, and how long it takes.`,
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPage() {
  return (
    <LegalPage title="Refund & Cancellation" path="/refund-policy">
      <p>
        Everything on {site.brand} is a digital product delivered instantly, so it can&rsquo;t be &ldquo;returned&rdquo;.
        That&rsquo;s why we ask you to read the product details and check software compatibility before buying. We
        still want every purchase to work for you — here is exactly when we refund.
      </p>

      <h2>We will refund you in full if</h2>
      <ul>
        <li>you were charged twice, or charged for an order that failed;</li>
        <li>
          the files or course access never reached your account, and we can&rsquo;t fix it within 3 working days of
          you telling us;
        </li>
        <li>a file is broken or doesn&rsquo;t match the product description, and we can&rsquo;t replace it with a working one;</li>
        <li>you bought a product you already owned (for example, a pack that was already in a bundle you bought).</li>
      </ul>

      <h2>Courses</h2>
      <p>
        You can ask for a refund within 7 days of buying a course, as long as you haven&rsquo;t watched or downloaded
        more than the first lesson.
      </p>

      <h2>When we can&rsquo;t refund</h2>
      <ul>
        <li>LUT packs that have been downloaded and work as described;</li>
        <li>change of mind, or buying without checking compatibility with your software;</li>
        <li>accounts suspended for sharing or reselling paid files.</li>
      </ul>

      <h2>Cancellations</h2>
      <p>
        Orders are delivered the moment payment succeeds, so an order can&rsquo;t be cancelled after payment. If you
        close the payment window before paying, no order is placed and nothing is charged. If money was deducted but
        the order shows as failed, it is refunded automatically by your bank or Razorpay, usually within 5–7 working
        days — or contact us and we&rsquo;ll help.
      </p>

      <h2>How to ask for a refund</h2>
      <p>
        Message us within 7 days of the purchase with the email on your account, the order date, and what went wrong.
        We reply within 2 working days.
      </p>

      <h2>How refunds are paid</h2>
      <p>
        Approved refunds go back to the original payment method (card, UPI, net banking or wallet) through Razorpay,
        and are initiated within 5–7 working days of approval. Your bank may take a few more days to show it. Access
        to refunded products is removed.
      </p>

      <h2>Contact</h2>
      <ContactLines />
    </LegalPage>
  );
}
