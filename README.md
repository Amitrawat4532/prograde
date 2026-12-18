# Subodit Arya — Cinematographer, Director & Colourist

A cinematic portfolio, LUT store and course site for [@cinematic_man.09](https://www.instagram.com/cinematic_man.09/).
Built with Next.js 16 (App Router, Cache Components), Tailwind CSS 4, React Three Fiber, GSAP ScrollTrigger and Lenis.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## The film, section by section

Mobile-first: ~90% of visitors are on phones, so every section is designed at 375px first and expanded for desktop.

| # | Section | Component | Phone | Desktop |
|---|---------|-----------|-------|---------|
| — | Hero | `sections/Hero.tsx` | Widescreen reel band + name, 2 CTAs, "new release" play chip | Full-bleed reel, letterbox-close scroll transition |
| 01 | Selected work | `sections/Work.tsx`, `portfolio/ProjectCard.tsx` | Featured film + swipe rail | Featured + rail with arrows |
| 02 | The lens | `sections/LensJourney.tsx` | *(skipped)* | Scroll-driven 3D lens |
| 03 | LUT store | `sections/LutStore.tsx`, `products/*` | Tall before/after, pack tabs, swipe rail | Wide comparator + 4-up grid |
| 04 | Courses | `sections/Courses.tsx` | Swipe rail | 4-up grid with tilt |
| 05 | About + services | `sections/About.tsx` | Compact bio, stats, 2-col services | Sticky still |
| 06 | Collaboration | `sections/WebCollab.tsx` | Compact | Browser frame tilts upright |
| 07 | Contact | `sections/Contact.tsx` | CTAs first | — |

A floating dock (`navigation/MobileDock.tsx`) gives phones "Book a shoot" / "Shop LUTs" after the hero.
Films play in one shared player (`ui/FilmPlayer.tsx`) — YouTube loads only when a film is opened.

Detail routes (all statically prerendered): `/work/[slug]`, `/luts/[slug]`, `/courses/[slug]`.

## Editing content

- **`lib/site.ts`** — name, socials, email, WhatsApp, web-studio credit. Fields set to `null` are hidden.
- **`lib/content.ts`** — films, hero reel, LUT packs, courses, about, services.

### Films & images (all real)

The portfolio is Subodit's nine credited releases on YouTube (credits copied from each video's description).
Every image on the site is a real frame from those films, stored in `public/work/<slug>/1-3.jpg`
(frames at 25/50/75% of each video, 1280×720, letterbox bars cropped).

To add a film: add an entry to `projects` in `lib/content.ts` with its `youtubeId`, and drop three frames into
`public/work/<slug>/`. `focus` (0–100) sets the horizontal focal point used when a wide frame is cropped tall.

**Want sharper images?** YouTube frames top out at 720p. Exporting stills from the original masters
(e.g. 2400px JPGs) into the same paths will make everything crisper, especially full-bleed on desktop.
On phones, hero and title images are deliberately shown as widescreen bands so 720p stays sharp.

### LUT previews

Each pack has a `grade` in `lib/content.ts`. The before/after slider runs that grade over a real frame once,
on a canvas (`lib/grading.ts`). Tune the numbers to match each real `.cube` file.

## Store, accounts & enquiries

| What | How | Server work |
|---|---|---|
| Contact, booking, "Build my website" | Form composes a message and opens **WhatsApp** (`components/ui/InquiryForm.tsx`) | none |
| Sign in | **Supabase Auth** — email 6-digit code (email is the only provider) | none (browser ↔ Supabase) |
| Profile, library, purchase history | Supabase tables, read from the browser under **RLS** (`/account`) | none |
| Cart | Saved in the browser (`lib/cart.ts`); "Add to cart" + "Buy now" on every product | none |
| Checkout (cart or single item) | **Razorpay** Checkout + 3 Supabase **Edge Functions** — one payment for the whole cart | only when someone buys |
| Thank-you email | Sent by the Edge Function via **Resend** | — |
| LUT download | Private Storage bucket, 2-minute signed link, owners only | none |

Anonymous visitors never load the Supabase SDK or call Supabase. Until the env vars are set, Buy buttons fall back to
an order message on WhatsApp / Instagram, so nothing looks broken.

### Purchase flow

1. **Checkout** (cart) or **Buy now** (one item) → sign-in sheet if needed (email code — the page never reloads).
2. `create-order` takes the list of product ids, prices them from `public.products` (never from the browser),
   drops anything already owned and any pack covered by a bundle in the same cart, and creates **one** Razorpay order.
3. Razorpay Checkout opens. On success, `verify-payment` checks the HMAC signature **and** asks Razorpay that the
   payment is captured for the right amount, then marks the order paid and grants the product (bundles grant every pack).
4. `razorpay-webhook` does the same if the tab was closed — fulfilment is idempotent, so the email is sent once.

### One-time setup

**1. Supabase project** (supabase.com → New project, region Mumbai)

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push                     # tables, RLS, storage bucket, products + prices
```

- **Auth → Email templates → Magic Link:** include the code, e.g. `Your cinematicman code: {{ .Token }}`.
- **Auth → SMTP:** add Resend's SMTP (smtp.resend.com) — Supabase's built-in mailer is limited to a few emails an hour.
- **Auth → URL configuration:** Site URL `https://cinematicman.in`, redirect URL `https://cinematicman.in/**`.
- **Storage → luts:** upload `himalayan-mist.zip`, `monsoon-noir.zip`, `amber-reel.zip`, `storyreel.zip`
  (names must match `file_path` in the products table).

**2. Edge Functions**

```bash
cp supabase/.env.functions.example supabase/.env.functions   # fill in Razorpay + Resend keys
npx supabase secrets set --env-file supabase/.env.functions
npx supabase functions deploy create-order
npx supabase functions deploy verify-payment
npx supabase functions deploy razorpay-webhook --no-verify-jwt
```

**3. Razorpay → Webhooks:** URL `https://YOUR_PROJECT_REF.supabase.co/functions/v1/razorpay-webhook`,
events `payment.captured`, `order.paid`, `payment.failed`, and the same secret as `RAZORPAY_WEBHOOK_SECRET`.

**4. Website env** (Vercel → Settings → Environment Variables): `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`). Do **not** add the secret key there. Redeploy.

Test end to end with `rzp_test_…` keys and Razorpay's test cards before switching to live keys.

### Changing prices or adding products

Prices are stored twice on purpose: `lib/content.ts` (what the page shows) and `public.products` (what Razorpay
charges). Change both — edit the row in Supabase **Table Editor**, or update the seed in the migration and
`npx supabase db push`. A new product needs a row there with the same `id` as its slug.

### Enquiry routing

- "Build my website" → `site.webStudio.whatsapp` (Krevia).
- Booking / contact → `site.contact.whatsapp` (Subodit). **Add his number in `lib/site.ts`** — until then these
  forms offer Copy + Instagram DM instead.

## Performance notes

- Three.js loads only via `next/dynamic({ ssr: false })`, only on desktop, and only ~1 screen before the lens
  section. Phones never download it.
- Each canvas uses `frameloop="never"` while off-screen. Lighting is an env-map baked once (`frames={1}`); no HDR downloads.
- The lens is procedural; the barrel is a single merged geometry (one draw call). One small dust particle system, desktop only.
- Phones/tablets: no WebGL, no smooth-scroll library, no pinned sections, native swipe rails only.
- Reveals use one shared `IntersectionObserver` + CSS transitions. Grain is one static SVG noise tile moved with `steps()`.
- Lenis smooth scroll runs only for fine pointers without reduced motion; touch devices keep native scrolling.
- `prefers-reduced-motion`: no intro, no pinning, no WebGL, no smooth scroll — all content visible.

## Styling note

Component classes (`.btn`, `.meta`, `.eyebrow`, `.display`…) in `app/globals.css` are unlayered, so they beat
Tailwind utilities. When a utility must override one of them, use Tailwind's important suffix, e.g. `btn h-11!`
or `meta text-[0.6rem]!`.
