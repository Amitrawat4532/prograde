import type { Metadata } from "next";
import { projects } from "@/lib/content";
import { site } from "@/lib/site";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { ParallaxGroup } from "@/components/portfolio/ParallaxGroup";

export const metadata: Metadata = {
  title: "Films",
  description: `${projects.length} released films shot, edited and graded by ${site.name}.`,
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <div className="page-enter px-[var(--gutter)] pb-24 pt-32 md:pt-44">
      <div className="mx-auto max-w-[1600px]">
        <p className="eyebrow mb-5 text-amber!">Selected work</p>
        <h1 className="display text-[clamp(3.4rem,14vw,11rem)]">
          All <span className="serif gold-text italic normal-case tracking-normal">films</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
          {projects.length} released films, 2023–2026 — shot, edited and graded by {site.name}. Tap ▶ to watch.
        </p>
        <div className="gold-rule my-10 md:my-14" />
        <ParallaxGroup className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <div key={p.slug}>
              <ProjectCard project={p} index={i} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw" aspect="aspect-[4/5] sm:aspect-[16/11]" />
            </div>
          ))}
        </ParallaxGroup>
      </div>
    </div>
  );
}
