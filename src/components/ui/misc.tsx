import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { LumiAvatar, LumiTip } from "@/components/lumi/lumi-tip";
import { PageLumi, StageHeader } from "@/components/app/page-stage";
import type { LumiPose } from "@/components/lumi/tips";
import { cn } from "@/lib/utils";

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

export function EmptyState({
  icon: Icon, title, description, action, sample, pose = "tip",
}: { icon: LucideIcon; title: string; description: string; action?: ReactNode; sample?: string[]; pose?: LumiPose }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-ink-900/60">
      <div className="flex flex-col gap-6 px-6 py-8 sm:flex-row sm:items-center sm:gap-8 sm:px-10">
        <LumiAvatar pose={pose} size={112} float />
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-fg">
            <Icon className="size-5 text-emerald" strokeWidth={1.8} aria-hidden />{title}
          </p>
          <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-fg-muted">{description}</p>
          {action && <div className="mt-5">{action}</div>}
        </div>
      </div>
      {sample && sample.length > 0 && (
        <div className="border-t border-line bg-ink-950/40 px-6 py-5 sm:px-10">
          <p className="mb-3 text-sm text-fg-subtle">Depois de cadastrar, fica assim (exemplo):</p>
          <ul className="space-y-2" aria-label="Exemplo do que vai aparecer aqui">
            {sample.map((row) => (
              <li key={row} className="flex items-center gap-3 rounded-lg border border-dashed border-ink-700 px-3.5 py-2.5 text-sm text-fg-subtle">
                <span className="size-2 rounded-full bg-ink-600" aria-hidden />{row}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse-soft rounded-sm bg-ink-800", className)} aria-hidden />;
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-line rounded-md border border-line" role="status" aria-label="Carregando">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5">
          <Skeleton className="size-8" />
          <div className="flex-1 space-y-2"><Skeleton className="h-3 w-1/3" /><Skeleton className="h-2.5 w-1/5" /></div>
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Carregando">
      <div className="mb-8 border-b border-line pb-6"><Skeleton className="h-6 w-48" /><Skeleton className="mt-3 h-3 w-80" /></div>
      <ListSkeleton />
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
