import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { courseMeta, courses } from "@/lib/content";
import { formatPrice, site } from "@/lib/site";
import { CourseCard } from "@/components/courses/CourseCard";
import { CourseTimeline } from "@/components/courses/CourseTimeline";
import { EnquireButtons } from "@/components/courses/EnquireButtons";
import { JsonLd } from "@/components/ui/JsonLd";

export const metadata: Metadata = {
  title: "All courses",
  description: `Online and hands-on filmmaking courses by ${site.name} — Film Academy, colour grading, cinematography, lighting and visual storytelling.`,
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  const flagship = courses.find((c) => c.phases) ?? courses[0];
  const rest = courses.filter((c) => c !== flagship);

  return (
    <div className="page-enter">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: courses.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${site.url}/courses/${c.slug}`,
            name: c.title,
          })),
        }}
      />

      {/* Intro */}
      <header className="relative overflow-hidden px-[var(--gutter)] pb-16 pt-32 md:pb-24 md:pt-44">
        <div aria-hidden className="gold-glow pointer-events-none absolute inset-x-0 top-0 h-[30rem]" />
        <div className="relative mx-auto max-w-[1600px]">
          <Link href="/" className="meta link-u text-ink-2">
            ← Home
          </Link>
          <p className="eyebrow mb-5 mt-10 text-amber!">Cinematic Man Academy</p>
          <h1 className="display text-[clamp(3.4rem,14vw,11rem)]">
            All <span className="serif gold-text italic normal-case tracking-normal">courses</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-2">
            {courses.length} ways to learn the craft — from a four-week hands-on academy to focused self-paced classes. Every one is taught the way {site.name} works on set.
          </p>
          <div className="gold-rule mt-12" />
        </div>
      </header>

      {/* Flagship + timeline */}
      <section aria-labelledby="flagship" className="px-[var(--gutter)] pb-20 md:pb-32">
        <div className="mx-auto max-w-[1600px]">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="meta inline-flex items-center gap-2 border border-amber/50 px-3 py-2 text-amber">
                <span className="rec bg-amber!" aria-hidden /> {flagship.kicker}
              </p>
              <h2 id="flagship" className="display mt-6 text-[clamp(2.6rem,7vw,6rem)]">
                {flagship.title}
              </h2>
              <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ink-2">{flagship.description}</p>
              <p className="meta mt-6 text-muted">
                {courseMeta(flagship)} · {flagship.level}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={`/courses/${flagship.slug}`} className="btn btn-solid justify-center" data-cursor="View">
                  Course details <span className="arrow" aria-hidden>→</span>
                </Link>
              </div>
            </div>
            <Link
              href={`/courses/${flagship.slug}`}
              data-cursor="View"
              className="frame-marks group relative block aspect-[16/10] overflow-hidden bg-panel lg:col-span-5"
            >
              <Image
                src={flagship.image.src}
                alt={flagship.image.alt}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={70}
                className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-out)] group-hover:scale-[1.05]"
                style={{ objectPosition: `${flagship.image.focus ?? 50}% 40%` }}
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </Link>
          </div>

          {flagship.phases && (
            <div className="mt-16 md:mt-24">
              <h3 className="eyebrow mb-8">The {flagship.duration}, phase by phase</h3>
              <CourseTimeline phases={flagship.phases} label={`${flagship.title} timeline`} />
            </div>
          )}
        </div>
      </section>

      {/* Everything else */}
      <section aria-labelledby="more" className="border-t border-line bg-[#0a0a09] px-[var(--gutter)] py-20 md:py-32">
        <div className="mx-auto max-w-[1600px]">
          <h2 id="more" className="display mb-10 text-[clamp(2.2rem,6vw,4.5rem)] md:mb-14">
            More <span className="serif gold-text italic normal-case tracking-normal">classes</span>
          </h2>
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((c, i) => (
              <li key={c.slug}>
                <CourseCard course={c} index={i + 1} />
              </li>
            ))}
          </ul>

          {/* Comparison table — quick scan */}
          <div className="mt-20 overflow-x-auto md:mt-28">
            <table className="w-full min-w-[40rem] border-collapse text-left">
              <caption className="eyebrow mb-4 text-left">At a glance</caption>
              <thead>
                <tr className="meta border-y border-line text-muted">
                  <th className="py-3 pr-4 font-normal">Course</th>
                  <th className="py-3 pr-4 font-normal">Length</th>
                  <th className="py-3 pr-4 font-normal">Level</th>
                  <th className="py-3 text-right font-normal">Fee</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.slug} className="border-b border-line">
                    <td className="py-4 pr-4">
                      <Link href={`/courses/${c.slug}`} className="link-u text-lg font-semibold uppercase tracking-[-0.02em]">
                        {c.title}
                      </Link>
                    </td>
                    <td className="meta py-4 pr-4 text-ink-2">{courseMeta(c)}</td>
                    <td className="meta py-4 pr-4 text-ink-2">{c.level}</td>
                    <td className="meta py-4 text-right text-amber">{c.price === undefined ? "On request" : formatPrice(c.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="glass-gold mt-20 grid gap-8 p-8 hover:translate-y-0! md:grid-cols-[1fr_auto] md:items-center md:p-12">
            <div>
              <p className="eyebrow text-amber!">Not sure where to start?</p>
              <p className="display mt-3 text-[clamp(1.8rem,4vw,3rem)]">Ask Subodit directly.</p>
              <p className="mt-3 max-w-lg text-ink-2">Message on Instagram for the next batch dates, fees and which course fits your level.</p>
            </div>
            <div className="md:w-72">
              <EnquireButtons course="Film Academy" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
