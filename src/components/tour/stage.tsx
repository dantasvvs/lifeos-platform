"use client";
import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { CharacterSignals, Mode } from "./signals";
import { nowSeconds } from "./signals";

// The 3D bundle (three.js + the scene) loads only in the browser, after the page.
const Scene = dynamic(() => import("./scene"), { ssr: false, loading: () => null });

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.warn("[conheca] 3D scene disabled:", error); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

// Without a graphics card the browser draws WebGL on the CPU (SwiftShader,
// llvmpipe, Microsoft Basic Render). The 3D Lumi would slow every page down
// there, so those devices get the still image. "tecnario:force-3d" in
// localStorage overrides this (used by the automated browser checks).
function isSoftwareRenderer(gl: WebGLRenderingContext) {
  try {
    if (localStorage.getItem("tecnario:force-3d") === "1") return false;
  } catch { /* storage blocked: decide from the renderer */ }
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

// Probed once per page load; the probe's context is released right away so it
// does not count against the browser's limit of live WebGL contexts.
let webglSupport: boolean | null = null;
function hasWebGL() {
  if (webglSupport !== null) return webglSupport;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    webglSupport = Boolean(gl) && !isSoftwareRenderer(gl!);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

interface Props {
  signals: React.RefObject<CharacterSignals>;
  version: number;
  reducedMotion: boolean;
  panelSide: "right" | "below";
  onSelectMode: (mode: Mode) => void;
  onPoke: () => void;
  /** Text under the character: with 3D running, and as a static image. null hides it. */
  caption?: { live: string; still: string } | null;
  /** Image shown while the 3D loads and when WebGL is missing. */
  poster?: string;
}

const DEFAULT_CAPTION = {
  live: "Este é o Lumi, o mascote do Tecnário. Toque nas luzes do peito dele para trocar de seção.",
  still: "Este é o Lumi, o mascote do Tecnário.",
};

type Support = "checking" | "webgl" | "none";

export function Stage({ signals, version, reducedMotion, panelSide, onSelectMode, onPoke, caption = DEFAULT_CAPTION, poster: posterSrc = "/lumi/poster.png" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [support, setSupport] = useState<Support>("checking");
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageShown, setPageShown] = useState(true);
  // With Cache Components, pages left behind stay mounted but hidden (React
  // Activity). Layout effects are cleaned up when hidden, so the 3D scene is
  // rendered only while this stage is actually shown and gives its WebGL
  // context back otherwise.
  const [shown, setShown] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(true);
    return () => { setShown(false); setReady(false); };
  }, []);

  useEffect(() => {
    // Feature detection has to run in the browser; this is its only effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupport(hasWebGL() ? "webgl" : "none");
  }, []);

  // Stop rendering when the stage is off screen or the tab is hidden.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setPageShown(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  // The character follows the cursor (or finger) anywhere on the page.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = box.current;
      const s = signals.current;
      if (!el || !s) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.38; // roughly the head
      const spanX = Math.max(window.innerWidth / 2, 320);
      const spanY = Math.max(window.innerHeight / 2, 320);
      s.pointer.x = Math.max(-1, Math.min(1, (e.clientX - cx) / spanX));
      s.pointer.y = Math.max(-1, Math.min(1, -(e.clientY - cy) / spanY));
      s.pointer.movedAt = nowSeconds();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
  }, [signals]);

  const onReady = useCallback(() => setReady(true), []);
  // The browser dropped our context (too many on the page, GPU reset): start a fresh scene.
  const onLost = useCallback(() => { setReady(false); setSceneKey((k) => k + 1); }, []);
  const showPoster = support !== "webgl" || !ready;

  const poster = (
    <Image
      src={posterSrc}
      alt=""
      fill
      priority
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="object-contain object-bottom"
    />
  );

  return (
    <div ref={box} className="relative h-full w-full">
      {/* Studio floor glow behind the character */}
      <div className="pointer-events-none absolute inset-x-[8%] bottom-[6%] top-[10%] rounded-full bg-[radial-gradient(closest-side,var(--color-emerald-soft),transparent)] opacity-80" aria-hidden />

      <div className={`absolute inset-0 transition-opacity duration-700 ${showPoster ? "opacity-100" : "opacity-0"}`} aria-hidden>
        {poster}
      </div>

      {support === "webgl" && shown && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
          <SceneBoundary fallback={null}>
            <Scene
              key={sceneKey}
              onLost={onLost}
              signals={signals}
              version={version}
              active={visible && pageShown}
              reducedMotion={reducedMotion}
              panelSide={panelSide}
              onSelectMode={onSelectMode}
              onPoke={onPoke}
              onReady={onReady}
            />
          </SceneBoundary>
        </div>
      )}

      {caption && (
        <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-fg-subtle lg:bottom-6">
          {support === "webgl" && ready ? caption.live : caption.still}
        </p>
      )}

      {support === "webgl" && !ready && (
        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-fg-subtle" role="status">
          Carregando o Lumi…
        </p>
      )}
    </div>
  );
}
