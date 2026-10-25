import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

export const legalLinks = [
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Refund & Cancellation" },
  { href: "/delivery-policy", label: "Shipping & Delivery" },
  { href: "/contact-us", label: "Contact Us" },
];

/** Shared layout for the policy pages: readable column, plain typography. */
export function LegalPage({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  return (
    <article className="page-enter mx-auto min-h-svh max-w-[1600px] px-[var(--gutter)] pb-24 pt-32">
      <p className="eyebrow mb-4">{site.brand} · Policies</p>
      <h1 className="display mb-4 text-[clamp(2.4rem,8vw,5.5rem)]">{title}</h1>
      <p className="meta mb-12 text-muted">Last updated {site.legal.updated}</p>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="max-w-2xl text-[15px] leading-relaxed text-ink-2 lg:col-span-8 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:uppercase [&_h2]:tracking-[-0.01em] [&_h2]:text-ink [&_li]:mt-2 [&_p]:mt-3 [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
        <nav aria-label="Policies" className="self-start lg:col-span-3 lg:col-start-10">
          <p className="eyebrow mb-4">All policies</p>
          <ul className="space-y-2 text-sm">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.href === path ? "page" : undefined}
                  className="link-u text-ink-2 aria-[current=page]:text-amber"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  );
}

/** How to reach the seller — only the channels that are filled in. */
export function ContactLines() {
  const { contact, social, legal } = site;
  return (
    <ul>
      {contact.email && (
        <li>
          Email: <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
      )}
      {contact.whatsapp && (
        <li>
          Phone / WhatsApp: <a href={`https://wa.me/${contact.whatsapp}`}>+{contact.whatsapp}</a>
        </li>
      )}
      <li>
        Instagram: <a href={social.instagram}>@{site.handle}</a>
      </li>
      {legal.address && <li>Address: {legal.address}</li>}
    </ul>
  );
}
