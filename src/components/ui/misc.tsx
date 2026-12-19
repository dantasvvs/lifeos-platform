import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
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
    <span className={cn("inline-flex h-5 items-center gap-1 rounded-xs border px-1.5 font-mono text-xs uppercase tracking-wider", tones[tone], className)}>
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
  title, description, crumbs, actions,
}: { title: string; description?: string; crumbs?: Crumb[]; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Trilha de navegação" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1 text-xs text-fg-subtle">
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1">
                  {c.href ? <Link className="hover:text-fg" href={c.href}>{c.label}</Link> : <span aria-current="page" className="text-fg-muted">{c.label}</span>}
                  {i < crumbs.length - 1 && <ChevronRight className="size-3" aria-hidden />}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="text-xl font-semibold tracking-tight text-fg sm:text-[22px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({
  icon: Icon, title, description, action, sample,
}: { icon: LucideIcon; title: string; description: string; action?: ReactNode; sample?: string[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-dashed border-ink-700">
      <div className="flex flex-col items-start gap-4 px-6 py-12 sm:items-center sm:text-center">
        <span className="grid size-11 place-items-center rounded-lg border border-emerald-line bg-emerald-soft text-emerald">
          <Icon className="size-5" strokeWidth={1.6} aria-hidden />
        </span>
        <div>
          <p className="text-base font-medium text-fg">{title}</p>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-fg-muted">{description}</p>
        </div>
        {action}
      </div>
      {sample && sample.length > 0 && (
        <ul className="space-y-2 border-t border-dashed border-ink-700 bg-ink-900/30 px-4 py-4 sm:px-6" aria-label="Exemplo do que vai aparecer aqui">
          {sample.map((row) => (
            <li key={row} className="flex items-center gap-3 rounded-md border border-line bg-ink-950/60 px-3 py-2.5 text-sm text-fg-subtle">
              <span className="size-2 rounded-full bg-ink-600" aria-hidden />{row}
              <span className="ml-auto font-mono text-2xs uppercase tracking-wider">exemplo</span>
            </li>
          ))}
        </ul>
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

/** A section with a mono label header and hairline — the system's main grouping device (not a card). */
export function Section({
  title, action, children, className, id,
}: { title: string; action?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section className={cn("mb-10", className)} aria-labelledby={id}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={id} className="label">{title}</h2>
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
