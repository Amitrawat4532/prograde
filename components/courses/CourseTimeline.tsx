import type { Phase } from "@/lib/content";

const icons: Record<Phase["icon"], React.ReactNode> = {
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  gimbal: (
    <>
      <rect x="8" y="3" width="8" height="6" rx="1" />
      <path d="M12 9v6M9 21h6M12 15l-3 6M12 15l3 6" />
    </>
  ),
  shoot: (
    <>
      <circle cx="12" cy="7" r="3" />
      <path d="M5 20c0-4 3-6 7-6s7 2 7 6" />
    </>
  ),
  edit: (
    <>
      <rect x="3" y="5" width="18" height="12" rx="1.5" />
      <path d="M8 21h8M12 17v4" />
      <circle cx="9" cy="11" r="1.6" />
      <circle cx="15" cy="11" r="1.6" />
    </>
  ),
};

/**
 * The phase-by-phase plan of a course: four glass cards joined by a gold line,
 * with a week ruler beneath on desktop and a vertical timeline on phones.
 */
export function CourseTimeline({ phases, label = "Course timeline" }: { phases: Phase[]; label?: string }) {
  return (
    <div aria-label={label}>
      <ol className="relative grid gap-5 lg:grid-cols-4 lg:gap-6">
        {phases.map((p, i) => (
          <li key={p.title} className="relative pl-9 lg:pl-0">
            {/* Mobile spine */}
            <span aria-hidden className="absolute bottom-[-1.25rem] left-[0.7rem] top-6 w-px bg-gradient-to-b from-amber/60 to-amber/10 lg:hidden" />
            <span aria-hidden className="absolute left-0 top-6 grid h-[1.4rem] w-[1.4rem] place-items-center rounded-full border border-amber/70 bg-black text-[0.6rem] text-amber lg:hidden">
              {i + 1}
            </span>

            <article className="glass-gold relative flex h-full flex-col p-6">
              <span aria-hidden className="absolute right-5 top-4 select-none font-semibold leading-none tracking-[-0.06em] text-amber/15 [font-size:4.5rem]">
                {i + 1}
              </span>
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="h-9 w-9 fill-none stroke-amber [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.3]"
              >
                {icons[p.icon]}
              </svg>
              <p className="meta mt-5 text-amber">
                Phase {i + 1} · {p.duration}
              </p>
              <h3 className="mt-2 text-[1.35rem] font-semibold uppercase leading-[0.98] tracking-[-0.03em]">{p.title}</h3>
              <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[0.92rem] leading-snug text-ink-2">
                {p.items.map((it) => (
                  <li key={it} className="flex gap-3">
                    <span aria-hidden className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-amber" />
                    {it}
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>

      {/* Week ruler — desktop */}
      <div aria-hidden className="relative mt-10 hidden lg:block">
        <span className="gold-rule absolute inset-x-0 top-[0.35rem]" />
        <ol className="relative grid grid-cols-4 gap-6">
          {phases.map((p) => (
            <li key={p.title} className="flex flex-col items-start gap-3">
              <span className="h-3 w-3 rounded-full border border-amber bg-black shadow-[0_0_0_4px_rgb(227_176_75/0.12)]" />
              <span className="meta text-ink-2">{p.week}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
