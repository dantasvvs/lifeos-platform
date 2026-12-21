import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { LumiTip } from "@/components/lumi/lumi-tip";
import { PageLumi, StageHeader } from "@/components/app/page-stage";
import type { LumiPose } from "@/components/lumi/tips";
import { cn } from "@/lib/utils";
import { EmptyStage } from "@/components/empty/empty-stage";

type Tone = "neutral" | "emerald" | "amber" | "danger" | "info";
const tones: Record<Tone, string> = {
  neutral: "border-ink-700 text-fg-muted",
  emerald: "border-emerald-line bg-emerald-soft text-emerald",
  amber: "border-amber/30 bg-amber-soft text-amber",
  danger: "border-danger/30 bg-danger-soft text-danger",
  info: "border-info/30 text-info",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("ui-badge inline-flex h-5 items-center gap-1 rounded-xs border px-1.5 font-mono text-xs uppercase tracking-wider", tones[tone], className)}>
      {children}
    </span>
  );
}

export function StatusDot({ tone = "neutral" }: { tone?: Tone }) {
  const c = { neutral: "bg-fg-faint", emerald: "bg-emerald", amber: "bg-amber", danger: "bg-danger", info: "bg-info" }[tone];
  return <span className={cn("inline-block size-1.5 shrink-0 rounded-full", c)} aria-hidden />;
}

export interface Crumb { label: string; href?: string }

export function PageHeader({
  title, description, crumbs, actions, tip = true,
}: { title: string; description?: string; crumbs?: Crumb[]; actions?: ReactNode; tip?: boolean }) {
  return (
    <StageHeader>
      <div className="relative grid md:grid-cols-[minmax(0,1fr)_230px] lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="relative z-10 min-w-0 px-6 py-7 sm:px-9 sm:py-9">
          {crumbs && crumbs.length > 1 && (
            <nav aria-label="Trilha de navegação" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1 text-sm text-fg-subtle">
                {crumbs.map((c, i) => (
                  <li key={i} className="flex items-center gap-1">
                    {c.href ? <Link className="hover:text-fg" href={c.href}>{c.label}</Link> : <span aria-current="page" className="text-fg-muted">{c.label}</span>}
                    {i < crumbs.length - 1 && <ChevronRight className="size-3.5" aria-hidden />}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="flex items-start gap-4">
            <h1 className="min-w-0 flex-1 font-display text-[2.1rem] font-semibold leading-[1.02] tracking-[-0.035em] text-fg sm:text-[3rem]">{title}</h1>
            <PageLumi still className="-mr-2 -mt-3 h-20 w-16 shrink-0 md:hidden" sizes="64px" />
          </div>
          {description && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">{description}</p>}
          {actions && <div className="mt-6 flex flex-wrap gap-2">{actions}</div>}
          {tip && <LumiTip variant="stage" />}
        </div>
        <PageLumi className="pointer-events-auto hidden min-h-[17rem] md:block" />
      </div>
    </StageHeader>
  );
}

/**
 * What a list shows before it has anything: Lumi with a short line, the next
 * step, and an animated preview of how the list will look, labelled as an example.
 * Server-safe: the icon is rendered here and only serializable props cross to the client half.
 */
export function EmptyState({
  icon: Icon, title, description, action, sample, pose, say,
}: { icon: LucideIcon; title: string; description: string; action?: ReactNode; sample?: string[]; pose?: LumiPose; say?: string }) {
  return (
    <EmptyStage
      icon={<Icon className="size-4" strokeWidth={1.9} />}
      title={title} description={description} action={action} sample={sample} pose={pose} say={say}
    />
  );
}

/** A graphite placeholder with a soft light sweeping across it. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-white/[0.05]",
        !className?.includes("rounded") && "rounded-lg",
        "after:absolute after:inset-0 after:-translate-x-full after:bg-[linear-gradient(100deg,transparent_20%,rgba(255,255,255,0.06)_50%,transparent_80%)]",
        "motion-safe:after:animate-[skeleton-shimmer_1.8s_ease-in-out_infinite]",
        className,
      )}
      aria-hidden
    />
  );
}

function SkeletonRows({ rows }: { rows: number }) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.06] bg-[#0d1012]/70" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-white/[0.05] px-5 py-4 last:border-b-0" style={{ opacity: 1 - i * 0.12 }}>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className={cn("h-3", i % 2 ? "w-2/5" : "w-1/2")} />
            <Skeleton className={cn("h-2.5", i % 2 ? "w-1/4" : "w-1/3")} />
          </div>
          <Skeleton className="hidden h-5 w-16 shrink-0 rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Carregando">
      <span className="sr-only">Carregando</span>
      <SkeletonRows rows={rows} />
    </div>
  );
}

/** Loading shape of a whole page: the stage header, then a list. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Carregando">
      <span className="sr-only">Carregando</span>
      <div className="relative mb-10 overflow-hidden rounded-[1.75rem] border border-white/[0.06] bg-[#0d1012]" aria-hidden>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(38%_90%_at_88%_75%,rgba(47,191,138,0.09),transparent_70%)]" />
        <div className="grid md:grid-cols-[minmax(0,1fr)_230px] lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="px-6 py-7 sm:px-9 sm:py-9">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="mt-6 h-9 w-3/4 max-w-sm rounded-lg sm:h-11" />
            <Skeleton className="mt-4 h-3 w-full max-w-lg rounded-full" />
            <Skeleton className="mt-2 h-3 w-2/3 max-w-md rounded-full" />
            <div className="mt-7 flex gap-2">
              <Skeleton className="h-9 w-32 rounded-full" />
              <Skeleton className="h-9 w-24 rounded-full" />
            </div>
          </div>
          <div className="hidden min-h-[15rem] md:block" />
        </div>
      </div>
      <SkeletonRows rows={5} />
    </div>
  );
}

/** A titled group of content. */
export function Section({
  title, action, children, className, id,
}: { title: string; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={cn("mb-10", className)} aria-labelledby={id}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={id} className="font-display text-lg font-semibold tracking-tight text-fg">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function KeyValue({ items }: { items: Array<[string, ReactNode]> }) {
  return (
    <dl className="grid grid-cols-1 divide-y divide-line rounded-md border border-line sm:grid-cols-2 sm:divide-y-0">
      {items.map(([k, v], i) => (
        <div key={k} className={cn("flex items-baseline justify-between gap-4 px-4 py-2.5 sm:border-line", i >= 2 && "sm:border-t", i % 2 === 0 && "sm:border-r")}>
          <dt className="text-sm text-fg-subtle">{k}</dt>
          <dd className="truncate text-right text-sm text-fg">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
