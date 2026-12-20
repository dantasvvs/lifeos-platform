"use client";
import { useEffect, useSyncExternalStore } from "react";
import type { CountKey } from "./nav-config";

/** Live numbers next to the menu items. Written by NavCounts (server), read by the menu. */
export type NavCountMap = Partial<Record<CountKey, number>> & { warrantiesSoon?: number; diagnosticsWaiting?: number };

let counts: NavCountMap = {};
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb); };
const EMPTY: NavCountMap = {};

export function useNavCounts() {
  return useSyncExternalStore(subscribe, () => counts, () => EMPTY);
}

export function SetNavCounts({ value }: { value: NavCountMap }) {
  const key = JSON.stringify(value);
  useEffect(() => {
    counts = JSON.parse(key) as NavCountMap;
    listeners.forEach((l) => l());
  }, [key]);
  return null;
}
