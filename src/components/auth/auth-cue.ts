"use client";
import { useEffect, useRef, useSyncExternalStore, type FocusEvent } from "react";
import { pulseLumiMood, setLumiMood } from "@/components/lumi/lumi-bus";

/**
 * What is happening in the sign-in form right now, so Lumi can say something
 * that fits. The mood itself goes through the shared Lumi bus; this store only
 * carries the reason, which picks the line in his speech bubble.
 */
export type AuthCue = "name" | "email" | "password" | "pending" | "error" | "success";

const FOCUS_CUES = new Set<AuthCue>(["name", "email", "password"]);

let current: AuthCue | null = null;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb); };

function setCue(cue: AuthCue | null) {
  if (current === cue) return;
  current = cue;
  listeners.forEach((l) => l());
}

export function useAuthCue() {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

function cueOf(el: EventTarget | null): AuthCue | null {
  if (!(el instanceof HTMLElement)) return null;
  const v = el.closest<HTMLElement>("[data-lumi-cue]")?.dataset.lumiCue;
  return v === "name" || v === "email" || v === "password" ? v : null;
}

/**
 * Wires a form to Lumi: he listens while you type your name or e-mail, looks
 * away while you type a password, thinks while the form is sent, frowns at an
 * error and celebrates a success. Everything is handed back on unmount.
 */
export function useAuthLumi(state: { error?: string; success?: string; fields?: Record<string, string> } | null, pending: boolean) {
  const last = useRef(state);

  useEffect(() => {
    if (pending) {
      setCue("pending");
      setLumiMood("thinking");
      return;
    }
    if (current === "pending") { setCue(null); setLumiMood(null); }
    if (state === last.current) return;
    last.current = state;
    if (state?.error || (state?.fields && Object.keys(state.fields).length > 0)) {
      setCue("error");
      pulseLumiMood("confused", 2400);
    } else if (state?.success) {
      setCue("success");
      pulseLumiMood("celebrating", 2800);
    }
  }, [state, pending]);

  useEffect(() => () => { setCue(null); setLumiMood(null); }, []);

  return {
    onFocus(e: FocusEvent<HTMLFormElement>) {
      const cue = cueOf(e.target);
      if (!cue || current === "pending") return;
      setCue(cue);
      setLumiMood(cue === "password" ? "thinking" : "listening");
    },
    onBlur(e: FocusEvent<HTMLFormElement>) {
      // Moving between two fields: the focus handler takes over, without a flicker.
      if (cueOf(e.relatedTarget)) return;
      if (current && FOCUS_CUES.has(current)) { setCue(null); setLumiMood(null); }
    },
  };
}
