"use client";
import { Fragment, useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION, ScrollTrigger, prefersReducedMotion } from "./gsap";

/**
 * A heading that rises in word by word. The element keeps the whole sentence
 * as its accessible name; the split words are hidden from assistive tech.
 */
export function SplitText({
  as: Tag = "h2", text, className, id, delay = 0, onScroll = true,
}: { as?: ElementType; text: string; className?: string; id?: string; delay?: number; onScroll?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const words = el.querySelectorAll<HTMLElement>(".split-word");
    gsap.set(words, { y: 0, yPercent: 108, animation: "none" });
    const tween = gsap.to(words, {
      yPercent: 0, duration: MOTION.word, ease: MOTION.ease, stagger: MOTION.stagger, delay,
      scrollTrigger: onScroll ? { trigger: el, start: "top 85%", once: true } : undefined,
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [delay, onScroll]);
  const words = text.split(" ");
  return (
    <Tag ref={ref} id={id} className={className} aria-label={text} data-split="">
      <span aria-hidden>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="split-line"><span className="split-word">{w}</span></span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

/** A block that fades and rises into place the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0, as: Tag = "div" }: { children: ReactNode; className?: string; delay?: number; as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    gsap.set(el, { opacity: 0, y: 24, animation: "none" });
    const tween = gsap.to(el, {
      opacity: 1, y: 0, duration: MOTION.block, ease: MOTION.easeSoft, delay,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [delay]);
  return <Tag ref={ref} className={className} data-reveal="">{children}</Tag>;
}

export { ScrollTrigger };
