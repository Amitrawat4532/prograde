
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { heroStage } from "@/lib/stage";
import Image from "next/image";
import { projects } from "@/lib/content";
import { PlayFilmButton } from "@/components/ui/FilmPlayer";
import { site } from "@/lib/site";

/** A wall of real frames, interleaved so neighbouring tiles come from different films. */
const wall = [0, 1, 2].flatMap((n) => projects.map((p) => p.stills[n]));
const COLS = 7;
const rows = [0, 1, 2].map((r) => wall.slice(r * COLS, r * COLS + COLS));
/** Width weights per row so the mosaic feels cut by hand, not gridded. */
const grow = [
  [1.3, 1, 1.5, 1, 1.2, 1.4, 1],
  [1.6, 1.1, 1, 1.3, 1.1, 1, 1.4],
  [1, 1.4, 1.1, 1.5, 1, 1.3, 1.1],
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  /* ---------- Intro animation ---------- */
  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const q = gsap.utils.selector(el);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroStage.intro = 1;
      return;
    }

    let seen = false;

    try {
      seen = sessionStorage.getItem("intro-seen") === "1";
      sessionStorage.setItem("intro-seen", "1");
    } catch {}

    const phone = window.matchMedia("(max-width: 767px)").matches;
    const k = (seen ? 0.45 : 1) * (phone ? 0.7 : 1);

    heroStage.intro = 0;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .to(
          q("[data-hero-slate]"),
          { opacity: 1, duration: 0.6 * k, ease: "power2.out" },
          0.15 * k
        )
        .to(
          q("[data-hero-slate]"),
          { opacity: 0, duration: 0.5 * k, ease: "power2.in" },
          0.95 * k
        )
        .to(
          q("[data-hero-black]"),
          { opacity: 0, duration: 1.6 * k, ease: "power2.inOut" },
          1.1 * k
        )
        .set(q("[data-hero-black]"), { display: "none" })
        .to(
          heroStage,
          { intro: 1, duration: 3 * k, ease: "power3.out" },
          1.1 * k
        )
        .to(
          q("[data-hero-line] > span"),
          { y: 0, duration: 1.4, stagger: 0.1 },
          1.4 * k
        )
        .to(
          q("[data-hero-fade]"),
          { opacity: 1, y: 0, duration: 1.1, stagger: 0.07 },
          1.9 * k
        )
        .to(
          q("[data-hero-cta]"),
          { opacity: 1, y: 0, duration: 1, stagger: 0.08 },
          2.4 * k
        );
    }, el);

    return () => ctx.revert();
  }, []);

  const reel = projects[0];

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="hero relative bg-black">
      <div className="relative h-[clamp(21rem,46svh,34rem)] overflow-hidden bg-black sm:h-[clamp(23rem,50svh,36rem)]">
        {/* FILM-STILL MOSAIC */}
        <div aria-hidden className="absolute inset-0 z-0 flex flex-col gap-[2px] bg-black">
          {rows.map((row, r) => (
            <div key={r} className="flex min-h-0 flex-1 gap-[2px]">
              {row.map((still, c) => (
                <div
                  key={`${r}-${c}`}
                  style={{ flexGrow: grow[r][c], flexBasis: 0 }}
                  className="relative min-w-0 overflow-hidden max-sm:nth-[n+4]:hidden"
                >
                  <Image
                    src={still.src}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 20vw, 40vw"
                    quality={55}
                    preload={r === 0 && c < 2}
                    className="object-cover"
                    style={{ objectPosition: `${still.focus ?? 50}% 50%` }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* SHADE: just enough behind the title; the mosaic stays visible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_55%_45%_at_50%_48%,rgb(5_5_5/0.72),rgb(5_5_5/0.25)_70%,rgb(5_5_5/0.1)_100%),linear-gradient(180deg,rgb(5_5_5/0.55)_0%,transparent_22%,transparent_70%,rgb(5_5_5/0.85)_100%)]"
        />

        {/* HERO CONTENT — title card over the mosaic, player bar underneath */}
        <div
          data-hero-copy
          className="absolute inset-0 z-20 flex flex-col px-[var(--gutter)] pb-[max(1rem,env(safe-area-inset-bottom))] pt-[5.5rem] text-center sm:pt-[7rem]"
        >
          <div className="my-auto flex flex-col items-center">
            <h1 id="hero-title" className="font-semibold uppercase leading-[0.92] tracking-[-0.03em] text-[clamp(2.2rem,8vw,5.5rem)]">
              <span data-hero-line className="block overflow-hidden pb-[0.05em]">
                <span className="block">Subodit Arya</span>
              </span>
            </h1>
            <p data-hero-fade className="mt-3 text-[clamp(0.8rem,1.8vw,1.25rem)] font-medium text-ink-2 sm:mt-3">
              {[site.role, ...site.roles].slice(0, -1).join(", ")} &amp; {site.roles[site.roles.length - 1]}
            </p>
            <p data-hero-fade className="gold-text mt-3 text-[clamp(1rem,2.2vw,1.6rem)] font-semibold uppercase tracking-[0.04em] sm:mt-4">
              Showreel {reel.year}
            </p>
          </div>

          {/* Player bar */}
          <div data-hero-cta className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-center gap-x-5 gap-y-3 border-t border-amber/30 pt-4 sm:justify-between">
            <PlayFilmButton
              id={reel.youtubeId}
              title={`${reel.title} — ${reel.artist}`}
              poster={reel.stills[1].src}
              label="Play showreel"
              className="group flex items-center gap-3 transition-opacity hover:opacity-80 [&>span:first-child]:border-amber [&>span:first-child]:bg-amber/10"
            />
            <span aria-hidden className="relative order-last h-px w-full bg-ink/25 sm:order-none sm:w-auto sm:flex-1">
              <span className="absolute inset-y-0 left-0 w-[8%] bg-amber" />
              <span className="absolute -top-[5px] left-[8%] h-[11px] w-[11px] -translate-x-1/2 rounded-full bg-amber" />
            </span>
            <span className="flex items-center gap-3">
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-ink-2 transition-colors hover:text-ink"
                aria-label={`${site.name} on Instagram, @${site.handle}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 fill-none stroke-amber [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="0.6" className="fill-amber" />
                </svg>
                <span className="meta text-[0.75rem]! tracking-[0.06em]! normal-case!">@{site.handle}</span>
              </a>
              <a href={site.social.instagram} target="_blank" rel="noreferrer" data-cursor="Follow" className="btn btn-amber h-9! px-5! text-[0.68rem]!">
                Follow
              </a>
            </span>
          </div>
        </div>

        {/* INTRO BLACK SCREEN */}
        <div data-hero-black aria-hidden="true" className="hero-black absolute inset-0 z-30 bg-black">
          <p data-hero-slate className="meta absolute inset-0 grid place-items-center text-ink-2 opacity-0">
            <span>
              <span className="rec mr-3 align-middle" />
              {site.brandUpper} — {site.name}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
