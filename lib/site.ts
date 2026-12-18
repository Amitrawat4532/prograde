/**
 * Site-wide identity and contact config.
 * Anything set to `null` is hidden from the UI until filled in.
 */
export const site = {
  /** The brand — store, courses, site identity. */
  brand: "cinematicman",
  brandUpper: "cinematicman",
  /** The person behind it. */
  name: "Subodit Arya",
  shortName: "SUBODIT ARYA",
  handle: "cinematic_man.09",
  role: "Cinematographer",
  roles: ["Director", "Colourist"],
  tagline: "Visual stories crafted frame by frame.",
  description:
    "cinematicman is the studio of Subodit Arya — a cinematographer, colourist and editor working between Dehradun and Mumbai — shooting music videos, brand films and commercials, and selling professional LUT packs and online colour grading courses.",
  /** Public domain shown in messages, independent of the deploy URL. */
  domain: "cinematicman.com",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.cinematicman.com/",
  locations: ["Dehradun", "Mumbai"],
  basedIn: "Dehradun",
 siteLogo: "/sitelogo_transparent.png",
  social: {
    instagram: "https://www.instagram.com/cinematic_man.09/",
    // Instagram DM deep link — the fallback buying/booking channel.
    instagramDm: "https://ig.me/m/cinematic_man.09",
    youtube: null as string | null,
  },

  contact: {
    email: null as string | null,
    // Digits only, with country code, e.g. "919876543210".
    whatsapp: "919372298646",
  },

  /** Business details shown on the policy pages (Razorpay checks these). */
  legal: {
    /** Who sells: the person or registered business name on the bank account. */
    owner: "Subodit Arya",
    /** Full postal address, e.g. "12 Rajpur Road, Dehradun, Uttarakhand 248001". */
    address: null as string | null,
    /** Courts with jurisdiction over disputes. */
    jurisdiction: "Dehradun, Uttarakhand",
    updated: "25 October 2026",
  },

  /** The studio that designed & built this site — receives website inquiries. */
  webStudio: {
    name: "Amit Rawat",
    studio: "Krevia",
    label: "Design & development",
    url: "https://krevia.kreatrs.com/",
    instagram: "https://www.instagram.com/amitrawat4532/",
    instagramHandle: "@amitrawat4532",
    email: "support.krevia@gmail.com",
    // Digits only, with country code.
    whatsapp: "919119003684",
    whatsappDisplay: "+91 91190 03684",
    /** Optional screenshot of the Krevia site for the browser mockup, e.g. "/studio/krevia.jpg" in /public. */
    preview: null as string | null,
  },

  currency: "INR",
} as const;

export function whatsappLink(text: string) {
  if (!site.contact.whatsapp) return null;
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** WhatsApp chat with the web studio (Krevia), with a prefilled message. */
export function studioWhatsappLink(text = `Hi Amit, I saw your work on ${site.domain} and I'd like a website.`) {
  return `https://wa.me/${site.webStudio.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: site.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
