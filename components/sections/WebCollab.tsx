import { site, studioWhatsappLink } from "@/lib/site";
import { ActionDialog } from "@/components/ui/ActionDialog";
import { RevealText } from "@/components/animations/RevealText";
import { PauseOffscreen } from "@/components/animations/PauseOffscreen";

const studio = site.webStudio;
// const studioHost = studio.url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const channels = [
  // { label: "WhatsApp", value: studio.whatsappDisplay, href: studioWhatsappLink() },
  { label: "Email", value: studio.email, href: `mailto:${studio.email}?subject=${encodeURIComponent("Website enquiry")}` },
  { label: "Instagram", value: studio.instagramHandle, href: studio.instagram },
  // { label: "Website", value: studioHost, href: studio.url },
];

/**
 * Who built this site — said plainly — and how to hire them.
 * Same editorial layout as the Contact section: big type, channel rows, CTA stack.
 */
export function WebCollab() {
  return (
    <section id="build" aria-labelledby="build-title" className="relative overflow-hidden bg-[#0b0b0a] px-[var(--gutter)] py-20 md:py-32">
      {/* Its own light — cool blue + tungsten — so it doesn't read as a second Contact section */}
      <PauseOffscreen className="pointer-events-none absolute inset-0">
        <div className="leak right-[-15%] top-[-10%] h-[65vmax] w-[65vmax] bg-[radial-gradient(circle,rgb(110_130_255/0.12),transparent_60%)]" />
        <div className="leak bottom-[-35%] left-[-15%] h-[60vmax] w-[60vmax] bg-[radial-gradient(circle,rgb(227_176_75/0.12),transparent_60%)] [animation-delay:-7s]" />
      </PauseOffscreen>

      <div className="relative mx-auto max-w-[1600px]">
        {/* Unmissable credit */}
        <a
          href={studio.url}
          target="_blank"
          rel="noopener"
          className="group mb-12 flex flex-col gap-2 border-y border-line py-5 sm:flex-row sm:items-center sm:justify-between md:mb-16"
          data-cursor="Visit"
        >
          <span className="meta text-muted">06 — This website was designed &amp; developed by</span>
          <span className="flex items-baseline gap-3 text-[clamp(1.4rem,3.4vw,2.4rem)] font-semibold uppercase leading-none tracking-[-0.03em]">
            {studio.name}
            <span className="serif text-[0.8em] normal-case italic tracking-normal text-amber">× {studio.studio}</span>
            <span aria-hidden className="text-muted transition-transform duration-500 group-hover:translate-x-1 group-hover:text-ink">
              ↗
            </span>
          </span>
        </a>

        <p className="eyebrow mb-6" data-reveal="fade">
          Need a website that feels like your brand?
        </p>
        <RevealText
          id="build-title"
          lines={[
            "Your work deserves",
            <span key="b">
              a better <span className="serif italic normal-case tracking-normal text-amber">digital</span>
            </span>,
            "experience.",
          ]}
          className="display text-[clamp(2.6rem,9.5vw,9rem)]"
        />

        <div className="mt-10 grid gap-10 md:mt-16 lg:grid-cols-12">
          {/* CTAs — first on phones, right column on desktop */}
          <div className="flex flex-col gap-3 lg:order-2 lg:col-span-4 lg:col-start-9">
            <a href={studioWhatsappLink()} target="_blank" rel="noopener" className="btn btn-amber justify-center" data-cursor="Chat">
              WhatsApp me ↗
            </a>
            <ActionDialog
              label={
                <>
                  Build my website <span className="arrow" aria-hidden>→</span>
                </>
              }
              className="btn w-full justify-center"
              cursor="Let's talk"
              kind="website"
              variant="website"
              title="Let’s build it"
              intro={
                <p>
                  Tell me about your brand. You&rsquo;ll hear back from {studio.name} at {studio.studio} within a day.
                </p>
              }
              submitLabel="Send project brief"
            />
            <a href={studio.url} target="_blank" rel="noopener" className="btn justify-center" data-cursor="Visit">
              Visit {studio.studio} ↗
            </a>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">
              Premium, high-performance websites for creators, brands and businesses — Next.js, Shopify, WordPress and 3D.
              Fastest reply on WhatsApp.
            </p>
          </div>

          {/* Direct channels */}
          <dl className="border-t border-line lg:order-1 lg:col-span-7">
            {channels.map((c) => (
              <div key={c.label} className="group flex items-baseline justify-between gap-4 border-b border-line py-4 md:py-6">
                <dt className="meta shrink-0 text-muted">{c.label}</dt>
                <dd className="min-w-0 text-right text-[clamp(1.05rem,2.4vw,2rem)] font-medium tracking-[-0.02em]">
                  <a href={c.href} target="_blank" rel="noopener" className="link-u break-words">
                    {c.value} <span className="text-muted transition-colors group-hover:text-amber">↗</span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
