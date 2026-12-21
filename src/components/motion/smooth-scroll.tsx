"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

/**
 * Smooth scrolling for the public pages (Lenis), driven by GSAP's ticker so
 * ScrollTrigger reads the same positions. Off under reduced motion.
 */
let active: Lenis | null = null;

/** Scrolls back to the top, through Lenis when it is running (it owns the scroll position). */
export function scrollToTop() {
  if (active) active.scrollTo(0, { duration: 1.1 });
  else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
    active = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Fonts and images change page height after load.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("load", refresh);
      if (active === lenis) active = null;
      lenis.destroy();
    };
  }, []);
  return null;
}
