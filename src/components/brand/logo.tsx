import { cn } from "@/lib/utils";

/** LIFEOS symbol: an open system frame with an active node — "your tech, under supervision". */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5", className)} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path
        d="M13.5 4H5.2C4.54 4 4 4.54 4 5.2v13.6c0 .66.54 1.2 1.2 1.2h13.6c.66 0 1.2-.54 1.2-1.2V10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
      <path d="M8 15.5h4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" opacity=".55" />
      <rect x="16" y="3" width="5" height="5" rx="1.1" fill="var(--color-emerald)" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-fg", className)}>
      <LogoMark />
      {!compact && (
        <span className="font-mono text-[13px] font-semibold tracking-[0.18em]">
          LIFE<span className="text-fg-subtle">OS</span>
        </span>
      )}
    </span>
  );
}
