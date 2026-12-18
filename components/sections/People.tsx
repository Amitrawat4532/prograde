import Image from "next/image";
import Link from "next/link";
import { about, media } from "@/lib/content";
import { site, studioWhatsappLink } from "@/lib/site";
import { ActionDialog } from "@/components/ui/ActionDialog";
import { PersonSection } from "./PersonSection";

const studio = site.webStudio;

/** Chapter one: who is behind the films and the classes. */
export function Filmmaker() {
  return (
    <PersonSection
      id="about"
      chapter="The filmmaker"
      name={site.name}
      role={`${[site.role, ...site.roles].join(" · ")} · ${site.basedIn}`}
      lead={about.intro}
      body={about.body}
      facts={about.stats}
      factsLabel="By the numbers"
      caption="Still — Mann Mohini (DOP Subodit Arya)"
      visual={
        <Image
          src={media.about.src}
          alt={media.about.alt}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          quality={70}
          className="object-cover"
          style={{ objectPosition: `${media.about.focus}% 50%` }}
        />
      }
      actions={
        <>
          <Link href="/courses" className="btn btn-amber justify-center" data-cursor="View">
            Explore courses <span className="arrow" aria-hidden>→</span>
          </Link>
          <Link href="/work" className="btn justify-center" data-cursor="Watch">
            Watch the films
          </Link>
          <ActionDialog
            label={
              <>
                Book a shoot <span className="arrow" aria-hidden>→</span>
              </>
            }
            className="btn justify-center"
            cursor="Book"
            kind="booking"
            variant="booking"
            title="Book a shoot"
            intro={<p>Share the idea, dates and location — you&rsquo;ll get a reply with availability and a quote.</p>}
            submitLabel="Send request"
          />
        </>
      }
      links={[{ label: `@${site.handle}`, href: site.social.instagram }]}
    />
  );
}

/** Chapter two: who built the website — same layout, same weight. */
export function Builder() {
  return (
    <PersonSection
      id="build"
      chapter="The builder"
      name={studio.name}
      role={`${studio.label} · ${studio.studio}`}
      lead="This website was designed and developed by Amit at Krevia — premium, high-performance websites for creators, brands and businesses."
      body="From a film portfolio like this one to online stores and 3D experiences: fast, clean and built to sell. Fastest reply on WhatsApp."
      facts={[
        { value: "Next.js", label: "Web apps" },
        { value: "Shopify", label: "Online stores" },
        { value: "WordPress", label: "Content sites" },
        { value: "3D", label: "Immersive web" },
      ]}
      factsLabel="What he builds"
      caption={`${studio.studio} — design & development`}
      visual={
        studio.preview ? (
          <Image src={studio.preview} alt={`${studio.studio} website preview`} fill sizes="(min-width: 1024px) 40vw, 100vw" quality={75} className="object-cover object-top" />
        ) : (
          <div aria-hidden className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,rgb(227_176_75/0.18),transparent_70%),linear-gradient(160deg,#14110b,#050505)]">
            <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgb(227_176_75)_1px,transparent_1px),linear-gradient(90deg,rgb(227_176_75)_1px,transparent_1px)] [background-size:44px_44px]" />
            <div className="relative text-center">
              <p className="gold-text text-[clamp(4rem,14vw,8rem)] font-semibold leading-none tracking-[-0.06em]">
                {studio.studio.slice(0, 1)}
              </p>
              <p className="meta mt-3 text-ink-2">{studio.studio}</p>
            </div>
          </div>
        )
      }
      actions={
        <>
          <a href={studioWhatsappLink()} target="_blank" rel="noopener" className="btn btn-amber justify-center" data-cursor="Chat">
            WhatsApp me <span className="arrow" aria-hidden>→</span>
          </a>
          <ActionDialog
            label={
              <>
                Build my website <span className="arrow" aria-hidden>→</span>
              </>
            }
            className="btn justify-center"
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
        </>
      }
      links={[
        { label: studio.email, href: `mailto:${studio.email}?subject=${encodeURIComponent("Website enquiry")}` },
        { label: studio.instagramHandle, href: studio.instagram },
      ]}
    />
  );
}
