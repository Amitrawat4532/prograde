"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useInView, useTier } from "@/lib/hooks";
import { useSitePaused } from "@/lib/pause";
import { easeInOut, journeyStage, range } from "@/lib/stage";
import { lutPacks } from "@/lib/content";

const LensJourneyCanvas = dynamic(() => import("@/components/3d/LensJourneyCanvas"), { ssr: false });

const stages = [
  { n: "01", title: "Distance", body: "Every project starts far away — with a feeling, not a shot list.", at: [0.02, 0.24] },
  { n: "02", title: "Focus", body: "Then we move closer. Lenses chosen for faces, not spec sheets.", at: [0.26, 0.48] },
  { n: "03", title: "Aperture", body: "Light is shaped on set — what to reveal, and what to keep in shadow.", at: [0.5, 0.7] },
  { n: "04", title: "Through the glass", body: "And finally, colour. Where an image becomes a look.", at: [0.74, 0.97] },
] as const;

// The frame revealed inside the lens is the same one the LUT store opens with.
const reveal = lutPacks[0];

/**
 * The signature 3D moment. Desktop gets the full lens; phones and tablets a
 * lite build (fewer polygons, DPR 1, no particles) over a shorter scroll.
 * Reduced motion / no WebGL skip it entirely.
 *
 * Ending: as the camera reaches the glass, an iris opens from the centre of the
 * lens and one of Subodit's frames floods the screen — first flat LOG, then the
 * grade blooms in — before it settles into the LUT store's colour.
 */
export function LensJourney() {
  const tier = useTier();
  if (tier === "off") return null;
  return <Journey lite={tier === "lite"} />;
}

function Journey({ lite }: { lite: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const captions = useRef<(HTMLLIElement | null)[]>([]);
  const iris = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const graded = useRef<HTMLDivElement>(null);
  const settle = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLParagraphElement>(null);

  const inView = useInView(section, "100px");
  // Fetch three.js only once the section is about a screen away.
  const near = useInView(section, "100% 0px", true);
  const paused = useSitePaused();
  // Once the photo covers the screen the lens is invisible — stop rendering it.
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    // Never inherit a stale value (e.g. coming back from another page) —
    // that used to start the camera inside the barrel, i.e. a black screen.
    journeyStage.progress = 0;
    // Take the nodes once: Next keeps visited pages mounted but hidden, and
    // React clears refs while hidden — a late ScrollTrigger refresh must not
    // read `ref.current` then.
    const els = {
      stage: stage.current,
      iris: iris.current,
      ring: ring.current,
      plate: plate.current,
      graded: graded.current,
      tag: tag.current,
      settle: settle.current,
    };
    if (Object.values(els).some((el) => !el)) return;
    const n = els as { [K in keyof typeof els]: NonNullable<(typeof els)[K]> };
    const caps = [...captions.current];
    let isCovered = false;
    let diag = 1;
    const measure = () => {
      diag = Math.hypot(n.stage.clientWidth, n.stage.clientHeight);
    };
    measure();

    const apply = (p: number) => {
      journeyStage.progress = p;

      caps.forEach((el, i) => {
        if (!el) return;
        const [a, b] = stages[i].at;
        const o = Math.min(range(p, a, a + 0.04), 1 - range(p, b - 0.04, b));
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - o) * 18}px, 0)`;
      });

      // Iris: a circle that opens from the lens centre to past the corners.
      const open = easeInOut(range(p, 0.72, 0.9));
      const r = 5 + open * 68; // % of the reference length (diag / √2)
      n.iris.style.clipPath = `circle(${r}% at 50% 50%)`;
      n.iris.style.visibility = p > 0.715 ? "visible" : "hidden";
      // Warm edge riding the iris, fading as it reaches the frame edges.
      const ringPx = (2 * r * diag) / (100 * Math.SQRT2);
      n.ring.style.transform = `translate(-50%, -50%) scale(${ringPx / 1000})`;
      n.ring.style.opacity = String(p > 0.715 ? (1 - open) * 0.9 : 0);
      // The plate drifts back as it opens — a push through the glass.
      n.plate.style.transform = `scale(${1.3 - 0.3 * easeInOut(range(p, 0.72, 0.97))})`;
      // LOG → graded.
      n.graded.style.opacity = String(easeInOut(range(p, 0.83, 0.94)));
      n.tag.style.opacity = String(range(p, 0.9, 0.95));
      // Settle into the LUT store's top colour for a seamless hand-off.
      n.settle.style.opacity = String(range(p, 0.95, 1) * 0.92);

      const nextCovered = p > 0.92;
      if (nextCovered !== isCovered) {
        isCovered = nextCovered;
        setCovered(nextCovered);
      }
    };

    const ctx = gsap.context(() => {
      const st = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => apply(self.progress),
          // Also sync after layout changes (fonts, images, resize), not only on scroll.
          onRefresh: (self) => {
            measure();
            apply(self.progress);
          },
        },
      }).scrollTrigger!;
      apply(st.progress);
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} id="lens" aria-labelledby="lens-title" className="relative h-[240svh] bg-black lg:h-[300vh]">
      <div ref={stage} className="sticky top-0 h-svh overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgb(227_176_75/0.10),transparent_70%)]"
        />
        <div className="absolute inset-0">
          {near && <LensJourneyCanvas active={inView && !covered && !paused} lite={lite} />}
        </div>

        {/* The frame inside the lens */}
        <div ref={iris} aria-hidden className="invisible absolute inset-0 [clip-path:circle(5%_at_50%_50%)]">
          <div ref={plate} className="absolute inset-0 will-change-transform">
            <Image
              src={reveal.image.src}
              alt=""
              fill
              sizes="100vw"
              quality={80}
              className="object-cover [filter:saturate(0.45)_contrast(0.72)_brightness(1.08)]"
              style={{ objectPosition: `${reveal.image.focus ?? 50}% 50%` }}
            />
            <div ref={graded} className="absolute inset-0 opacity-0 will-change-[opacity]">
              <Image
                src={reveal.image.src}
                alt=""
                fill
                sizes="100vw"
                quality={80}
                className="object-cover"
                style={{ objectPosition: `${reveal.image.focus ?? 50}% 50%` }}
              />
            </div>
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(5_5_5/0.45)_0%,transparent_30%,transparent_55%,rgb(5_5_5/0.85)_100%)]" />
          <div ref={settle} className="absolute inset-0 bg-[#140d07] opacity-0" />
        </div>
        <div
          ref={ring}
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[1000px] w-[1000px] rounded-full opacity-0 will-change-transform [background:radial-gradient(circle,transparent_63%,rgb(255_196_120/0.55)_69%,rgb(227_176_75/0.18)_72%,transparent_76%)]"
        />

        <div className="absolute left-0 top-0 px-[var(--gutter)] pt-24 lg:pt-28">
          <p className="eyebrow mb-4">03 — Process</p>
          <h2 id="lens-title" className="display max-w-[12ch] text-[clamp(2rem,4.5vw,4rem)]">
            How an image <span className="serif italic normal-case tracking-normal text-ink-2">is made</span>
          </h2>
        </div>

        <ol>
          {stages.map((s, i) => (
            <li
              key={s.n}
              ref={(el) => {
                captions.current[i] = el;
              }}
              className="absolute bottom-[10svh] left-[var(--gutter)] right-[var(--gutter)] max-w-md opacity-0 lg:bottom-[12vh] lg:right-auto"
            >
              <p className="meta mb-3 text-amber">
                {s.n} / 04 — {s.title}
              </p>
              <p className="text-[clamp(1.25rem,5.6vw,2.2rem)] font-medium leading-[1.15] tracking-[-0.02em]">{s.body}</p>
            </li>
          ))}
        </ol>

        <p ref={tag} className="meta pointer-events-none absolute bottom-[4svh] right-[var(--gutter)] text-ink-2 opacity-0 lg:bottom-[5vh]">
          Graded — <span className="text-amber">{reveal.name}</span>
        </p>
      </div>
    </section>
  );
}
