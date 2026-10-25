"use client";

import { useState, useSyncExternalStore } from "react";

/**
 * Site-wide "pause": while a film is playing, every WebGL canvas stops
 * rendering and CSS loops freeze (html[data-paused]), so the YouTube player
 * gets the whole CPU/GPU. Each caller holds the pause under its own key, so one
 * player closing can't un-pause the site while another is still open.
 */
let paused = false;
const holders = new Set<string>();
const listeners = new Set<() => void>();

export function setSitePaused(key: string, hold: boolean) {
  if (hold) holders.add(key);
  else holders.delete(key);
  const next = holders.size > 0;
  if (next === paused) return;
  paused = next;
  if (next) document.documentElement.dataset.paused = "true";
  else delete document.documentElement.dataset.paused;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useSitePaused() {
  return useSyncExternalStore(subscribe, () => paused, () => false);
}

/**
 * A key that changes when the WebGL context is lost (GPU reset, tab evicted on
 * mobile, too many contexts) so the <Canvas> remounts with a fresh context
 * instead of staying blank until a reload.
 */
export function useContextRecovery() {
  const [key, setKey] = useState(0);
  const onCreated = ({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    gl.domElement.addEventListener(
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        setTimeout(() => setKey((k) => k + 1), 300);
      },
      { once: true },
    );
  };
  return { key, onCreated };
}
