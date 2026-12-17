import Image from "next/image";
import Link from "next/link";
import { courseMeta, courses } from "@/lib/content";
import { RevealText } from "@/components/animations/RevealText";
import { CourseCard } from "@/components/courses/CourseCard";
import { ParallaxGroup } from "@/components/portfolio/ParallaxGroup";
import { Rail } from "@/components/ui/Rail";

/** Right after the banner: the flagship academy course up front, then every other course. */
export function Courses() {
  const flagship = courses.find((c) => c.phases) ?? courses[0];
  const rest = courses.filter((c) => c !== flagship);

  return (
    <section id="courses" aria-labelledby="courses-title" className="relative overflow-hidden bg-[#0a0a09] px-[var(--gutter)] py-20 md:py-32">
      <div aria-hidden className="gold-glow pointer-events-none absolute inset-x-0 top-0 h-[28rem]" />
      <div className="relative mx-auto max-w-[1600px]">
        <header className="mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-5" data-reveal="fade">
              01 — Cinematic Man Academy
            </p>
            <RevealText
              id="courses-title"
              lines={[
                "Learn",
                <span key="s">
                  to <span className="serif gold-text italic normal-case tracking-normal">see.</span>
                </span>,
              ]}
              className="display text-[clamp(3.2rem,15vw,9rem)]"
            />
          </div>
          <div data-reveal="fade" className="flex flex-col gap-5 md:items-end">
            <p className="max-w-sm text-[0.95rem] leading-relaxed text-ink-2 md:text-right">
              The workflow behind his films, taught step by step — from your first manual exposure to a graded final cut.
            </p>
            <Link href="/courses" className="btn w-fit" data-cursor="View">
              All courses <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
        </header>

        {/* Flagship */}
        <Link
          href={`/courses/${flagship.slug}`}
          data-cursor="View"
          className="group relative mb-8 block overflow-hidden border border-amber/25 bg-black md:mb-12"
        >
          <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9]">
            <Image
              src={flagship.image.src}
              alt={flagship.image.alt}
              fill
              sizes="(min-width: 1600px) 1500px, 100vw"
              quality={70}
              className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-out)] group-hover:scale-[1.04]"
              style={{ objectPosition: `${flagship.image.focus ?? 50}% 40%` }}
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10 lg:bg-gradient-to-r lg:from-black lg:via-black/70 lg:to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end gap-6 p-6 sm:p-10 lg:max-w-[46rem] lg:justify-center lg:p-14">
              <p className="meta inline-flex w-fit items-center gap-2 border border-amber/50 px-3 py-2 text-amber">
                <span className="rec bg-amber!" aria-hidden /> {flagship.kicker}
              </p>
              <h3 className="display text-[clamp(2.6rem,8vw,6rem)]">{flagship.title}</h3>
              <p className="max-w-xl text-[0.95rem] leading-relaxed text-ink-2">{flagship.description}</p>
              {flagship.phases && (
                <ol className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                  {flagship.phases.map((p, i) => (
                    <li key={p.title} className="border-t border-amber/40 pt-3">
                      <span className="meta text-[0.6rem]! text-amber">
                        {String(i + 1).padStart(2, "0")} · {p.duration}
                      </span>
                      <span className="mt-1 block text-sm font-semibold uppercase leading-tight tracking-[-0.01em]">{p.title}</span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="meta flex items-center gap-4 text-ink-2">
                <span>{courseMeta(flagship)}</span>
                <span className="text-amber transition-transform duration-500 group-hover:translate-x-1">View course →</span>
              </p>
            </div>
          </div>
        </Link>

        <ParallaxGroup>
          <Rail count={rest.length} label="More courses" desktopGrid="lg:grid-cols-3">
            {rest.map((c, i) => (
              <li key={c.slug} className="w-[74%] shrink-0 pr-3 sm:w-[44%] lg:w-auto lg:pr-0">
                <CourseCard course={c} index={i + 1} />
              </li>
            ))}
          </Rail>
        </ParallaxGroup>
      </div>
    </section>
  );
}
