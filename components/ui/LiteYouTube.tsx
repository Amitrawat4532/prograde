"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { claimPlayback, embedUrl, onOtherPlayback, warmYouTube } from "./FilmPlayer";
import { setSitePaused } from "@/lib/pause";

/** Poster first; the YouTube iframe (and its ~1MB of JS) loads only on click. */
export function LiteYouTube({ id, title, poster }: { id: string; title: string; poster: string }) {
  const owner = useId();
  const [play, setPlay] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // While the film plays inline, pause the site's render loops and stop any
  // other film. The cleanup also runs when Next hides this page after a
  // navigation (the page stays mounted in the background), so the film stops
  // instead of playing on behind the next page.
  useEffect(() => {
    if (!play) return;
    claimPlayback(owner);
    setSitePaused(owner, true);
    const off = onOtherPlayback(owner, () => setPlay(false));
    const iframe = frame.current;
    return () => {
      off();
      setSitePaused(owner, false);
      iframe?.setAttribute("src", "about:blank"); // silence it now, before the re-render lands
      setPlay(false);
    };
  }, [play, owner]);

  return (
    <div>
      <div className="frame-marks relative aspect-video overflow-hidden bg-panel">
        {play ? (
          <iframe
            ref={frame}
            src={embedUrl(id)}
            loading="eager"
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlay(true)}
            onPointerEnter={warmYouTube}
            onTouchStart={warmYouTube}
            onFocus={warmYouTube}
            className="group absolute inset-0"
            data-cursor="Play"
            aria-label={`Play ${title}`}
          >
            <Image
              src={poster}
              alt=""
              fill
              sizes="(min-width: 1024px) 80vw, 100vw"
              quality={70}
              className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.03]"
            />
            <span aria-hidden className="absolute inset-0 bg-black/35 transition-colors group-hover:bg-black/20" />
            <span aria-hidden className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ink/70 bg-black/30 text-ink">
              <span className="ml-1 border-y-[10px] border-l-[16px] border-y-transparent border-l-ink" />
            </span>
            <span className="meta absolute bottom-5 left-5 text-ink">Watch the film</span>
          </button>
        )}
      </div>
      {play && (
        <div className="flex items-center justify-between gap-4 px-[var(--gutter)] pt-3 sm:px-0">
          <p className="meta truncate text-ink-2">
            <span className="rec mr-2 align-middle" aria-hidden /> Now playing
          </p>
          <button type="button" onClick={() => setPlay(false)} className="btn-close shrink-0">
            Close <span aria-hidden>✕</span>
          </button>
        </div>
      )}
    </div>
  );
}
