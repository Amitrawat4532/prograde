"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { lockScroll } from "@/lib/scroll";
import { setSitePaused } from "@/lib/pause";

type Film = { id: string; title: string; poster?: string };

const EVENT = "play-film";
const CLAIM = "claim-playback";
const PLAYER = "film-player";

/**
 * Only one film plays at a time: a player announces itself when it starts and
 * every other player stops on hearing it.
 */
export function claimPlayback(owner: string) {
  window.dispatchEvent(new CustomEvent<string>(CLAIM, { detail: owner }));
}

/** Calls `stop` whenever a different player starts. */
export function onOtherPlayback(owner: string, stop: () => void) {
  const on = (e: Event) => {
    if ((e as CustomEvent<string>).detail !== owner) stop();
  };
  window.addEventListener(CLAIM, on);
  return () => window.removeEventListener(CLAIM, on);
}

/**
 * Open connections to YouTube while the visitor is still reaching for the
 * button (hover / touch / focus), so the player starts in ~1s instead of
 * negotiating DNS + TLS with four hosts after the click.
 */
export function warmYouTube() {
  preconnect("https://www.youtube-nocookie.com");
  preconnect("https://www.youtube.com");
  preconnect("https://i.ytimg.com");
  preconnect("https://www.google.com");
}

/** Opens the shared player from anywhere. */
export function playFilm(film: Film) {
  warmYouTube();
  window.dispatchEvent(new CustomEvent<Film>(EVENT, { detail: film }));
}

/** The embed URL used everywhere a film plays. */
export const embedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

/**
 * One player for the whole site, mounted once in the layout. While it's open
 * every WebGL canvas and CSS loop on the page is paused, so the YouTube player
 * gets the whole machine (it used to fight three render loops — the "hang").
 */
export function FilmPlayer() {
  const ref = useRef<HTMLDialogElement>(null);
  const [film, setFilm] = useState<Film | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onPlay = (e: Event) => {
      setLoaded(false);
      setFilm((e as CustomEvent<Film>).detail);
    };
    window.addEventListener(EVENT, onPlay);
    return () => window.removeEventListener(EVENT, onPlay);
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d || !film) return;
    claimPlayback(PLAYER);
    setSitePaused(PLAYER, true);
    if (!d.open) d.showModal();
    lockScroll(true);
    const off = onOtherPlayback(PLAYER, () => {
      d.close();
      setFilm(null);
    });
    return () => {
      off();
      lockScroll(false);
      setSitePaused(PLAYER, false);
    };
  }, [film]);

  // Reset state directly — don't depend on the async `close` event alone.
  const dismiss = () => {
    ref.current?.close();
    setFilm(null);
  };

  return (
    <dialog
      ref={ref}
      onClose={() => setFilm(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      aria-label={film ? `Playing ${film.title}` : "Film player"}
      className="m-auto h-full max-h-none w-full max-w-none bg-black p-0 text-ink backdrop:bg-black"
    >
      {film && (
        <div className="flex h-full flex-col justify-center px-0 sm:px-[var(--gutter)]">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pb-3 sm:px-0">
            <p className="meta truncate text-ink-2">
              <span className="rec mr-2 align-middle" aria-hidden /> {film.title}
            </p>
            <button type="button" onClick={dismiss} className="btn-close shrink-0" autoFocus>
              Close <span aria-hidden>✕</span>
            </button>
          </div>
          <div className="relative mx-auto aspect-video w-full max-w-6xl overflow-hidden bg-panel">
            {/* Instant feedback: the film's own frame + a loader until YouTube is ready */}
            {!loaded && (
              <div aria-hidden className="absolute inset-0 grid place-items-center">
                {film.poster && (
                  // eslint-disable-next-line @next/next/no-img-element -- already-optimised URL, shown for a second
                  <img src={film.poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
                )}
                <span className="relative h-12 w-12 animate-spin rounded-full border-2 border-ink/25 border-t-amber" />
              </div>
            )}
            <iframe
              key={film.id}
              src={embedUrl(film.id)}
              title={film.title}
              loading="eager"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              onLoad={() => setLoaded(true)}
              className={`relative h-full w-full transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Small play trigger usable inside server components. */
export function PlayFilmButton({
  id,
  title,
  poster,
  label = "Play film",
  className = "",
}: {
  id: string;
  title: string;
  poster?: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => playFilm({ id, title, poster })}
      onPointerEnter={warmYouTube}
      onTouchStart={warmYouTube}
      onFocus={warmYouTube}
      className={className}
      data-cursor="Play"
      aria-label={`Play ${title}`}
    >
      <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/70 bg-black/40">
        <span className="ml-0.5 border-y-[6px] border-l-[10px] border-y-transparent border-l-ink" />
      </span>
      {label && <span className="meta">{label}</span>}
    </button>
  );
}
