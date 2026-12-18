import type { ReactNode } from "react";

export type Fact = { value: string; label: string };

type Props = {
  id?: string;
  /** Chapter label, e.g. "The filmmaker". */
  chapter: string;
  name: string;
  role: string;
  /** Lead paragraph, then supporting copy. */
  lead: string;
  body: string;
  facts: Fact[];
  factsLabel: string;
  /** The framed visual on the left. */
  visual: ReactNode;
  caption: string;
  /** Buttons / links under the copy. */
  actions: ReactNode;
  /** Quiet row of direct links under the buttons. */
  links?: { label: string; href: string }[];
};

/**
 * One layout for every "person" on the page — the filmmaker and the web studio —
 * so both read as equals: framed visual, chapter label, name, story, numbers, actions.
 */
export function PersonSection({ id, chapter, name, role, lead, body, facts, factsLabel, visual, caption, actions, links }: Props) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={titleId} className="relative overflow-hidden bg-black px-[var(--gutter)] py-20 md:py-32">
      <div aria-hidden className="gold-rule absolute inset-x-0 top-0" />
      <div aria-hidden className="gold-glow pointer-events-none absolute inset-x-0 top-0 h-[26rem]" />

      <div className="relative mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
        <figure className="lg:col-span-5" data-reveal="clip">
          <div className="frame-marks relative aspect-[4/5] overflow-hidden border border-amber/20 bg-panel sm:aspect-[16/11] lg:aspect-[4/5]">{visual}</div>
          <figcaption className="meta mt-3 text-muted">{caption}</figcaption>
        </figure>

        <div className="lg:col-span-7">
          <p data-reveal="fade" className="eyebrow mb-5 flex items-center gap-3 text-amber!">
            <span aria-hidden className="h-px w-8 bg-amber/60" />
            {chapter}
          </p>
          <h2 id={titleId} data-reveal="fade" className="display text-[clamp(2.6rem,6vw,5rem)]">
            {name}
          </h2>
          <p data-reveal="fade" className="meta mt-4 text-ink-2">
            {role}
          </p>

          <p data-reveal="fade" className="mt-8 max-w-2xl text-[clamp(1.1rem,2vw,1.5rem)] font-medium leading-[1.4] tracking-[-0.01em] text-ink">
            {lead}
          </p>
          <p data-reveal="fade" className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-ink-2">
            {body}
          </p>

          <div data-reveal="fade" className="mt-10">
            <p className="eyebrow mb-4">{factsLabel}</p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-6 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col gap-2">
                  <dd className="text-[clamp(1.25rem,1.9vw,1.7rem)] font-bold leading-none tracking-[-0.03em] text-ink">{f.value}</dd>
                  <dt className="text-[0.68rem] font-bold uppercase leading-snug tracking-[0.06em] text-ink-2">{f.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div data-reveal="fade" className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {actions}
          </div>
          {links && (
            <p data-reveal="fade" className="meta mt-6 flex flex-wrap gap-x-6 gap-y-2 text-muted">
              {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener" className="link-u hover:text-ink">
                  {l.label} ↗
                </a>
              ))}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
