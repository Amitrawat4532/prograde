import Image from "next/image";
import Link from "next/link";
import { courses, type Course } from "@/lib/content";
import { formatPrice } from "@/lib/site";
import { Rail } from "@/components/ui/Rail";

/** Course shown as a compact dark card: photo, title, length + fee, one button. */
function CourseTile({ course }: { course: Course }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-[#121211] p-2.5 transition-colors duration-500 hover:border-amber/40">
      <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/9] overflow-hidden rounded-sm bg-panel" data-cursor="View" tabIndex={-1} aria-hidden>
        <Image
          src={course.image.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 22vw, 74vw"
          quality={65}
          className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.05]"
          style={{ objectPosition: `${course.image.focus ?? 50}% 50%` }}
        />
      </Link>
      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <h3 className="text-[1.05rem] font-semibold uppercase leading-[1.05] tracking-[-0.01em] [overflow-wrap:anywhere] lg:text-[0.88rem] xl:text-[0.95rem]">{course.title}</h3>
                <p className="mt-auto flex items-baseline justify-between gap-3 pt-3 text-[0.9rem]">
          <span className="text-ink-2">{course.duration}</span>
          <span className="font-semibold text-ink">{course.price === undefined ? "Enquire" : formatPrice(course.price)}</span>
        </p>
        <Link href={`/courses/${course.slug}`} className="btn btn-amber mt-3 h-10! justify-center rounded-sm text-[0.7rem]!" data-cursor="View">
          View details
        </Link>
      </div>
    </article>
  );
}

/** Right after the banner: courses and a film showcase side by side. */
export function Courses() {
  return (
    <section id="courses" aria-labelledby="courses-title" className="relative overflow-hidden bg-[#0a0a09] px-[var(--gutter)] py-8 md:py-12">
      <div aria-hidden className="gold-glow pointer-events-none absolute inset-x-0 top-0 h-[24rem]" />
      <div className="relative mx-auto max-w-[1500px]">
        <h2 id="courses-title" className="mb-5 text-center text-[clamp(1.4rem,3.2vw,2.3rem)] font-semibold uppercase leading-[1.05] tracking-[-0.02em] md:mb-7">
          Explore courses
        </h2>
        <Rail count={courses.length} label="Courses" desktopGrid="lg:grid-cols-5 lg:gap-4" className="min-w-0">
          {courses.map((c) => (
            <li key={c.slug} className="w-[78%] shrink-0 pr-3 sm:w-[46%] lg:w-auto lg:pr-0">
              <CourseTile course={c} />
            </li>
          ))}
        </Rail>
        <p className="mt-6 text-center">
          <Link href="/courses" className="meta link-u text-ink-2 hover:text-amber" data-cursor="View">
            Compare all courses &amp; see the Film Academy timeline →
          </Link>
        </p>
      </div>
    </section>
  );
}
