
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { heroStage } from "@/lib/stage";
import Image from "next/image";
import { about, media } from "@/lib/content";
import { site } from "@/lib/site";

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

  /* ---------- Scroll animation ---------- */
  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        fine: "(hover: hover) and (pointer: fine)",
      },
      (c) => {
        const { motion, fine } = c.conditions as {
          motion: boolean;
          fine: boolean;
        };

        if (!motion) return;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate() {
            heroStage.scroll = this.progress();
          },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: fine ? true : 0.3,
          },
        });

        tl.to(
          q("[data-hero-copy]"),
          { yPercent: -30, opacity: 0, duration: 0.55 },
          0
        )
          .to(
            q("[data-hero-meta], [data-hero-chip]"),
            { opacity: 0, y: -12, duration: 0.3 },
            0
          )
          .to(
            q("[data-hero-dim]"),
            { opacity: 0.88, duration: 0.6 },
            0.4
          )
          .to(
            q("[data-bar]"),
            { scaleY: 1, duration: 0.7, ease: "power1.inOut" },
            0.3
          );

        if (!fine) return () => (heroStage.scroll = 0);

        const onMove = (e: PointerEvent) => {
          heroStage.mx = (e.clientX / innerWidth) * 2 - 1;
          heroStage.my = (e.clientY / innerHeight) * 2 - 1;
        };

        window.addEventListener("pointermove", onMove, {
          passive: true,
        });

        return () => {
          window.removeEventListener("pointermove", onMove);
          heroStage.scroll = 0;
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="hero relative h-[160svh] bg-black">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-black">
        {/* BACKGROUND PHOTO — swap `media.banner` in lib/content.ts */}
        <Image
          src={media.banner.src}
          alt={media.banner.alt}
          fill
          preload
          sizes="100vw"
          quality={80}
          className="z-0 object-cover"
          style={{ objectPosition: `${media.banner.focus ?? 50}% 30%` }}
        />

        {/* SHADE: darker on the text side and at the top, warm gold lift at the bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgb(5_5_5/0.88)_0%,rgb(5_5_5/0.55)_38%,rgb(5_5_5/0.35)_62%,rgb(5_5_5/0.95)_100%),linear-gradient(90deg,rgb(5_5_5/0.55)_0%,transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2 bg-[radial-gradient(ellipse_70%_90%_at_20%_110%,rgb(227_176_75/0.18),transparent_70%)]"
        />

        {/* SCROLL DIM OVERLAY */}
        <div data-hero-dim aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />

        {/* HERO CONTENT */}
        <div
          data-hero-copy
          className="absolute inset-0 z-20 flex flex-col px-[var(--gutter)] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[7rem] sm:pt-[11rem] lg:pb-[6vh]"
        >
          <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col">
            {/* TOP: name + Instagram */}
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <h1 id="hero-title" className="font-semibold uppercase leading-[0.9] tracking-[-0.045em] text-[clamp(2.6rem,10.5vw,7rem)] lg:text-[clamp(3rem,7.2vw,7rem)]">
                  <span data-hero-line className="block overflow-hidden pb-[0.05em]">
                    <span className="block">Subodit Arya</span>
                  </span>
                  <span className="sr-only"> — Cinematographer, Director and Colourist</span>
                </h1>

                <div data-hero-fade className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-4">
                  <a
                    href={site.social.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-2.5 text-ink-2 transition-colors hover:text-ink"
                    aria-label={`${site.name} on Instagram, @${site.handle}`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 fill-none stroke-amber [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.2" cy="6.8" r="0.6" className="fill-amber" />
                    </svg>
                    <span className="meta text-[0.78rem]! tracking-[0.08em]! normal-case!">@{site.handle}</span>
                  </a>
                  <a
                    href={site.social.instagram}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="Follow"
                    className="btn btn-amber h-9! px-5! text-[0.68rem]!"
                  >
                    Follow
                  </a>
                  <span className="meta hidden text-muted sm:inline">18.9K followers</span>
                </div>

                <p data-hero-fade className="meta mt-4 text-ink-2 sm:mt-5">
                  {site.role} · {site.roles.join(" · ")} · {site.basedIn}
                </p>
              </div>

              {/* About — intro, story and numbers */}
              <div data-hero-fade className="lg:col-span-5">
                <p className="line-clamp-4 text-[1.05rem] font-medium leading-[1.35] tracking-[-0.01em] text-ink sm:text-[1.2rem] lg:line-clamp-none lg:text-[clamp(1.1rem,1.6vw,1.5rem)]">{about.intro}</p>
                <p className="mt-4 hidden max-w-md text-[0.9rem] leading-relaxed text-ink-2 lg:block">{about.body}</p>
                <dl className="mt-6 hidden grid-cols-4 items-start gap-x-4 border-t border-amber/30 pt-5 lg:grid">
                  {about.stats.map((st) => (
                    <div key={st.label} className="flex flex-col gap-2">
                      <dd className="text-3xl font-bold leading-none tracking-[-0.03em] text-ink">{st.value}</dd>
                      <dt className="text-[0.68rem] font-bold uppercase leading-snug tracking-[0.06em] text-ink-2">{st.label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* BOTTOM: tagline + CTAs */}
            <div className="mt-auto flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <p data-hero-fade className="serif max-w-sm text-[clamp(1.5rem,6vw,2.25rem)] italic leading-snug">
                <span className="gold-text">{site.tagline}</span>
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
                <Link data-hero-cta href="/courses" className="btn btn-solid justify-center px-3! sm:px-6!">
                  Explore courses
                </Link>
                <Link data-hero-cta href="#work" className="btn justify-center px-3! sm:px-6!">
                  Watch work
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* TOP / BOTTOM CINEMATIC BARS */}
        <div aria-hidden="true" data-bar className="pointer-events-none absolute inset-x-0 top-0 z-[25] h-[30svh] origin-top scale-y-0 bg-black lg:h-[34vh]" />
        <div aria-hidden="true" data-bar className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-[30svh] origin-bottom scale-y-0 bg-black lg:h-[34vh]" />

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
