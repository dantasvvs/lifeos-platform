"use client";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LumiAvatar } from "@/components/lumi/lumi-tip";
import { lookFor, type LumiPose } from "@/components/lumi/tips";

const RISE = "motion-safe:animate-[rise-in_0.6s_cubic-bezier(.16,1,.3,1)_backwards]";

/** Lumi floats and, now and then, gives a small hop. Nothing moves when the user prefers reduced motion. */
function HoppingLumi({ pose }: { pose: LumiPose }) {
  const [hop, setHop] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const first = setTimeout(() => setHop((n) => n + 1), 700);
    const every = setInterval(() => { if (!document.hidden) setHop((n) => n + 1); }, 7000);
    return () => { clearTimeout(first); clearInterval(every); };
  }, []);
  return (
    <span className="lumi-float relative block" aria-hidden>
      <span key={hop} className={hop ? "rail-lumi-hop block origin-bottom" : "block"}>
        <LumiAvatar pose={pose} size={104} />
      </span>
      <span className="absolute inset-x-4 -bottom-1 h-2 rounded-full bg-black/50 blur-[6px]" />
    </span>
  );
}

/**
 * Client half of EmptyState: takes the module tone and Lumi's pose from the
 * current route. Everything it receives is serializable, so server pages can use it.
 */
export function EmptyStage({
  icon, title, description, action, sample, pose, say,
}: { icon: ReactNode; title: string; description: string; action?: ReactNode; sample?: string[]; pose?: LumiPose; say?: string }) {
  const look = lookFor(usePathname());
  const rows = sample ?? [];
  const shimmerDelay = `${0.45 + rows.length * 0.14 + 0.4}s`;
  return (
    <section
      aria-label={title}
      className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.06] bg-[#0d1012]"
      style={{ "--tone": look.tone } as CSSProperties}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_80%_at_12%_30%,color-mix(in_srgb,var(--tone)_13%,transparent),transparent_70%)]" aria-hidden />
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay" aria-hidden />

      <div className="relative flex flex-col gap-6 px-6 py-8 sm:flex-row sm:items-start sm:gap-8 sm:px-10 sm:py-10">
        <div className="flex shrink-0 items-end gap-3 sm:flex-col sm:items-center sm:gap-0">
          <HoppingLumi pose={pose ?? look.pose} />
          {say && (
            <p className={`relative order-first min-w-0 max-w-[15rem] rounded-2xl rounded-br-sm border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-sm leading-snug text-fg backdrop-blur-sm sm:order-none sm:mt-4 sm:max-w-[13rem] sm:rounded-2xl sm:rounded-br-2xl sm:rounded-tl-sm ${RISE}`} style={{ animationDelay: "0.35s" }}>
              <span className="mr-1.5 font-display font-semibold text-[var(--tone)]">Lumi</span>{say}
            </p>
          )}
        </div>
        <div className="min-w-0 sm:pt-3">
          <h2 className="flex items-center gap-2.5 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em] text-fg">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--tone)_14%,transparent)] text-[var(--tone)]" aria-hidden>{icon}</span>
            {title}
          </h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-fg-muted">{description}</p>
          {action && <div className="mt-6 flex flex-wrap gap-2">{action}</div>}
        </div>
      </div>

      {rows.length > 0 && (
        <div className="relative border-t border-white/[0.06] bg-black/20 px-6 py-6 sm:px-10">
          <p className="mb-3 flex items-center gap-2 text-sm text-fg-subtle">
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-fg-muted">Exemplo</span>
            Depois de cadastrar, fica assim (exemplo):
          </p>
          <div className="relative overflow-hidden rounded-xl">
          <ul className="space-y-2" aria-label="Exemplo do que vai aparecer aqui">
            {rows.map((row, i) => (
              <li
                key={row}
                className={`flex min-w-0 items-center gap-3 rounded-xl border border-dashed border-white/[0.1] bg-white/[0.015] px-3.5 py-3 text-sm text-fg-subtle ${RISE}`}
                style={{ animationDelay: `${0.45 + i * 0.14}s` }}
              >
                <span className="size-2 shrink-0 rounded-full bg-[color-mix(in_srgb,var(--tone)_55%,transparent)]" aria-hidden />
                <span className="truncate">{row}</span>
              </li>
            ))}
          </ul>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.05)_50%,transparent_70%)] motion-safe:animate-[skeleton-shimmer_2.8s_ease-in-out_infinite]"
              style={{ animationDelay: shimmerDelay }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
