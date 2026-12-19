import type { ReactNode } from "react";

export function PublicHero({ label, title, intro }: { label: string; title: string; intro?: string }) {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-16">
        <p className="label mb-4">{label}</p>
        <h1 className="max-w-3xl text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[38px]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-fg-muted">{intro}</p>}
      </div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className="legal mx-auto max-w-3xl px-5 py-14">{children}</div>;
}
