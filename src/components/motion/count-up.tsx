"use client";
import { useEffect, useRef } from "react";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const int = new Intl.NumberFormat("pt-BR");

/**
 * A number that counts up from zero when it first scrolls into view.
 * The final value is in the HTML from the start (no JavaScript, reduced motion
 * and screen readers get it as is); only the visible digits animate.
 */
export function CountUp({ value, format = "int", duration = 1.1, className }: { value: number; format?: "int" | "money"; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => (format === "money" ? money.format(n) : int.format(Math.round(n)));
  useEffect(() => {
    const el = ref.current?.firstElementChild as HTMLElement | null;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || value === 0) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / (duration * 1000));
        const eased = 1 - (1 - p) ** 4;
        el.textContent = fmt(value * eased);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // fmt depends only on format
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, format, duration]);
  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{fmt(value)}</span>
      <span className="sr-only">{fmt(value)}</span>
    </span>
  );
}
