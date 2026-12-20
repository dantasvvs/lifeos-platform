"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** Motion tokens shared by every entrance on the site. */
export const MOTION = {
  ease: "expo.out",
  easeSoft: "power3.out",
  word: 0.9,
  block: 0.8,
  stagger: 0.06,
} as const;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
