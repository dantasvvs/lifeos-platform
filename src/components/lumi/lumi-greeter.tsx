"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Stage } from "@/components/tour/stage";
import { createSignals, nowSeconds, type CharacterSignals, type Mood } from "@/components/tour/signals";

/**
 * The 3D Lumi on its own, in a given mood. Used where the character greets
 * people (sign-in) rather than drives navigation, so chest clicks count as pokes.
 */
export function LumiGreeter({ mood = "waving", caption = null, className, poster, tint = null }: { mood?: Mood; caption?: { live: string; still: string } | null; className?: string; poster?: string; tint?: string | null }) {
  const [initial] = useState(() => ({ ...createSignals("sobre"), mood, tint }));
  const signals = useRef<CharacterSignals>(initial);
  const [version, setVersion] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReducedMotion(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // A new mood starts its animation from the beginning.
  useEffect(() => {
    const s = signals.current;
    if (s.mood === mood) return;
    s.mood = mood;
    s.moodAt = nowSeconds();
    setVersion((v) => v + 1);
  }, [mood]);

  useEffect(() => {
    const s = signals.current;
    if (s.tint === tint) return;
    s.tint = tint;
    setVersion((v) => v + 1);
  }, [tint]);

  const onPoke = useCallback(() => {
    const s = signals.current;
    s.pokeAt = nowSeconds();
    s.pokeCount += 1;
    setVersion((v) => v + 1);
  }, []);

  return (
    <div className={className}>
      <Stage
        signals={signals}
        version={version}
        reducedMotion={reducedMotion}
        panelSide="right"
        onSelectMode={onPoke}
        onPoke={onPoke}
        caption={caption}
        poster={poster}
      />
    </div>
  );
}
