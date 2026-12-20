"use client";
import { useSyncExternalStore } from "react";
import type { StageMood } from "./tips";

/**
 * Lets any part of the screen tell the visible Lumi what to do for a moment
 * (the chat while it waits for an answer, a form while the person types).
 * The Lumi on screen (PageLumi in app pages, AuthLumiStage on sign-in pages)
 * follows the override; null hands control back to the page's default mood.
 *
 * Moods the 3D Lumi knows: idle, waving, scanning, thinking, pointing,
 * celebrating, listening, plus "happy" and "confused" (see tour/signals.ts).
 */
export type LumiMood = StageMood | "happy" | "confused";

let current: LumiMood | null = null;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb); };

export function setLumiMood(mood: LumiMood | null) {
  if (current === mood) return;
  current = mood;
  listeners.forEach((l) => l());
}

/** Plays a mood for a while, then hands back control (unless something else changed it meanwhile). */
export function pulseLumiMood(mood: LumiMood, ms = 2200) {
  setLumiMood(mood);
  setTimeout(() => { if (current === mood) setLumiMood(null); }, ms);
}

export function useLumiMoodOverride() {
  return useSyncExternalStore(subscribe, () => current, () => null);
}
