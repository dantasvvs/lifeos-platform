"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Stage } from "./stage";
import { AboutPanel, ContactPanel, ModulesPanel } from "./panels";
import { MODE_META, MODES, createSignals, nowSeconds, type CharacterSignals, type Mode, type Mood } from "./signals";

function parseMode(v: string | null): Mode {
  return (MODES as readonly string[]).includes(v ?? "") ? (v as Mode) : "sobre";
}

function useMediaQuery(query: string, initial: boolean) {
  const [match, setMatch] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

export function TourExperience() {
  const params = useSearchParams();
  const [mode, setModeState] = useState<Mode>(() => parseMode(params.get("secao")));
  const signals = useRef<CharacterSignals>(createSignals(mode));
  const [version, setVersion] = useState(0);
  const bump = useCallback(() => setVersion((v) => v + 1), []);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", false);
  const wide = useMediaQuery("(min-width: 1024px)", true);
  const panelTop = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<Mode, HTMLButtonElement | null>>({ sobre: null, modulos: null, contato: null });

  const applyMode = useCallback((next: Mode) => {
    setModeState(next);
    const s = signals.current;
    s.mode = next;
    s.modeAt = nowSeconds();
    s.mood = "idle";
    s.gaze = "pointer";
    bump();
  }, [bump]);

  const go = useCallback((next: Mode, opts: { focusTab?: boolean } = {}) => {
    if (next !== mode) {
      applyMode(next);
      const url = new URL(window.location.href);
      if (next === "sobre") url.searchParams.delete("secao"); else url.searchParams.set("secao", next);
      window.history.pushState({ secao: next }, "", url);
    }
    if (opts.focusTab) tabRefs.current[next]?.focus();
    // On phones the panel sits under the character: bring it into view.
    if (!wide) panelTop.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, [mode, applyMode, wide, reducedMotion]);

  // Back and forward buttons switch modes without reloading.
  useEffect(() => {
    const onPop = () => applyMode(parseMode(new URL(window.location.href).searchParams.get("secao")));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [applyMode]);

  const setMood = useCallback((m: Mood) => {
    const s = signals.current;
    if (s.mood === m) return;
    s.mood = m;
    s.moodAt = nowSeconds();
    s.gaze = m === "listening" || m === "thinking" ? "panel" : "pointer";
    bump();
  }, [bump]);

  const onPoke = useCallback(() => {
    const s = signals.current;
    s.pokeAt = nowSeconds();
    s.pokeCount += 1;
    bump();
  }, [bump]);

  const onType = useCallback(() => { signals.current.typedAt = nowSeconds(); }, []);
  const onLook = useCallback((on: boolean) => { signals.current.gaze = on ? "panel" : "pointer"; }, []);
  const setHover = (m: Mode | null) => { signals.current.hoverMode = m; bump(); };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = MODES.indexOf(mode);
    let next: Mode | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = MODES[(i + 1) % MODES.length];
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = MODES[(i - 1 + MODES.length) % MODES.length];
    if (e.key === "Home") next = MODES[0];
    if (e.key === "End") next = MODES[MODES.length - 1];
    if (next) { e.preventDefault(); go(next, { focusTab: true }); }
  };

  return (
    <div className="relative">
      <h1 className="sr-only">Conheça o Tecnário</h1>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] bg-[radial-gradient(70%_60%_at_25%_20%,rgba(47,191,138,0.07),transparent_70%)]" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
        {/* Character */}
        <div className="relative lg:sticky lg:top-14 lg:h-[calc(100svh-3.5rem)]">
          <div className="relative h-[46svh] min-h-[320px] max-h-[520px] lg:h-full lg:max-h-none">
            <Stage
              signals={signals}
              version={version}
              reducedMotion={reducedMotion}
              panelSide={wide ? "right" : "below"}
              onSelectMode={(m) => go(m)}
              onPoke={onPoke}
            />
          </div>
        </div>

        {/* Content */}
        <div ref={panelTop} className="scroll-mt-16 pb-20 lg:py-16">
          <div role="tablist" aria-label="Seções" className="sticky top-14 z-10 -mx-5 mb-8 flex gap-1 border-b border-line bg-ink-950/90 px-5 py-2 backdrop-blur-md lg:static lg:mx-0 lg:mb-10 lg:inline-flex lg:rounded-full lg:border lg:p-1">
            {MODES.map((m) => {
              const selected = m === mode;
              return (
                <button
                  key={m}
                  ref={(el) => { tabRefs.current[m] = el; }}
                  role="tab"
                  id={`tab-${m}`}
                  aria-selected={selected}
                  aria-controls={`painel-${m}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => go(m)}
                  onKeyDown={onTabKey}
                  onPointerEnter={() => setHover(m)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(m)}
                  onBlur={() => setHover(null)}
                  className={cn(
                    "relative inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors lg:flex-none",
                    selected ? "bg-ink-800 text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  <span className="size-2 rounded-full" style={{ backgroundColor: MODE_META[m].color, boxShadow: selected ? `0 0 10px ${MODE_META[m].color}` : "none" }} aria-hidden />
                  {MODE_META[m].label}
                </button>
              );
            })}
          </div>

          <div key={mode} id={`painel-${mode}`} role="tabpanel" aria-labelledby={`tab-${mode}`} tabIndex={-1} className="animate-mode-in focus:outline-none">
            {mode === "sobre" && <AboutPanel go={(m) => go(m)} />}
            {mode === "modulos" && <ModulesPanel onLook={onLook} />}
            {mode === "contato" && <ContactPanel setMood={setMood} onType={onType} />}
          </div>
        </div>
      </div>
    </div>
  );
}
