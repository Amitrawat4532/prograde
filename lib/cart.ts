"use client";

import { useSyncExternalStore } from "react";
import { catalog } from "./catalog";

/**
 * The cart: a list of product ids, saved in localStorage (no account or server
 * needed until checkout). Digital goods, so each product appears at most once.
 */
const KEY = "cinematicman-cart";
let items: string[] = [];
let loaded = false;
const listeners = new Set<() => void>();
const EMPTY: string[] = [];

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(raw)) items = raw.filter((id) => typeof id === "string" && catalog[id]);
  } catch {}
}

function commit(next: string[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  listeners.forEach((l) => l());
}

export type AddResult = "added" | "already" | "covered";

export const cart = {
  get: () => (load(), items),
  /** Adding a bundle removes the packs it contains; a pack already covered by a bundle in the cart isn't added. */
  add(id: string): AddResult {
    load();
    const item = catalog[id];
    if (!item) return "already";
    if (items.includes(id)) return "already";
    if (items.some((x) => catalog[x]?.includes.includes(id))) return "covered";
    commit([...items.filter((x) => !item.includes.includes(x)), id]);
    return "added";
  },
  remove(id: string) {
    load();
    commit(items.filter((x) => x !== id));
  },
  /** Drop ids (e.g. ones the user already owns, or just paid for). */
  removeMany(ids: Iterable<string>) {
    const drop = new Set(ids);
    load();
    if (items.some((x) => drop.has(x))) commit(items.filter((x) => !drop.has(x)));
  },
  clear: () => commit([]),
  subscribe(l: () => void) {
    listeners.add(l);
    // keep tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      loaded = false;
      load();
      l();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  },
};

/** Cart contents; empty on the server and first paint (no hydration mismatch). */
export function useCart() {
  return useSyncExternalStore(cart.subscribe, cart.get, () => EMPTY);
}
