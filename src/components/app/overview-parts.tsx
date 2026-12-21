import Link from "next/link";
import { CategoryIcon } from "@/components/app/category-icon";
import type { LumiPose } from "@/components/lumi/tips";
import { PageLumi } from "@/components/app/page-stage";
import { CountUp } from "@/components/motion/count-up";
import { DEVICE_CATEGORIES } from "@/lib/constants";
import { cn, daysUntil, formatMoney } from "@/lib/utils";

/* ------------------------------------------------------------------ Briefing */

export interface BriefingAction { href: string; label: string; primary?: boolean }

/** Lumi tells what deserves attention right now, in one sentence. */
export function Briefing({ greeting, headline, detail, pose, actions }: { greeting: string; headline: string; detail?: string; pose: LumiPose; actions: BriefingAction[] }) {
  return (
    <section aria-label="Resumo do Lumi" className="relative mb-14 grid items-end gap-6 sm:grid-cols-[auto_1fr] sm:gap-10">
      <div className="relative mx-auto h-44 w-32 sm:mx-0 sm:h-64 sm:w-52" role="img" aria-label="Lumi, o assistente do Tecnário">
        <PageLumi className="h-full w-full" mood={pose === "wave" ? "waving" : pose === "happy" ? "celebrating" : pose === "think" ? "thinking" : "idle"} sizes="160px" />
      </div>
      <div className="min-w-0 pb-2">
        <p className="text-[15px] text-fg-muted">{greeting}</p>
        <h1 className="mt-2 max-w-3xl font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-fg sm:text-[2.6rem]">{headline}</h1>
        {detail && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-fg-muted">{detail}</p>}
        <div className="mt-6 flex flex-wrap gap-2.5">
          {actions.map((a) => (
            <Link
              key={a.href + a.label}
              href={a.href}
              className={cn(
                "inline-flex h-10 items-center rounded-full px-4 text-sm font-medium transition-colors",
                a.primary ? "bg-emerald text-ink-950 hover:bg-[#45cc99]" : "border border-ink-700 text-fg hover:bg-ink-850",
              )}
            >
              {a.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Warranty timeline */

export interface TimelineWarranty { id: string; provider: string; ends_on: string; device: { id: string; name: string } | null }

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/**
 * The next twelve months as a track, with one mark per warranty end date.
 * The list underneath carries the same facts in text (and is what phones rely on).
 */
export function WarrantyTimeline({ warranties, threshold }: { warranties: TimelineWarranty[]; threshold: number }) {
  const span = 365;
  const today = new Date();
  const upcoming = warranties
    .map((w) => ({ ...w, days: daysUntil(w.ends_on) }))
    .filter((w) => w.days >= 0 && w.days <= span)
    .sort((a, b) => a.days - b.days);
  const expired = warranties.filter((w) => daysUntil(w.ends_on) < 0).length;
  const later = warranties.filter((w) => daysUntil(w.ends_on) > span).length;

  // Month boundaries inside the window.
  const ticks: { label: string; pct: number }[] = [];
  for (let i = 1; i <= 12; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
    const days = Math.round((d.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / 86_400_000);
    if (days <= span && days >= 24) ticks.push({ label: d.getMonth() === 0 ? `${MONTHS[0]} ${String(d.getFullYear()).slice(2)}` : MONTHS[d.getMonth()], pct: (days / span) * 100 });
  }

  if (warranties.length === 0) {
    return (
      <section aria-labelledby="linha-garantias" className="mb-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-ink-900/60 px-5 py-4">
        <div>
          <h2 id="linha-garantias" className="font-display text-lg font-semibold tracking-tight">Garantias</h2>
          <p className="mt-0.5 text-sm text-fg-muted">Nenhuma garantia cadastrada. Registre uma e eu aviso {threshold} dias antes de vencer.</p>
        </div>
        <Link href="/dashboard/garantias" className="rounded-full border border-line px-4 py-2 text-sm text-fg hover:border-emerald/60 hover:text-emerald">Cadastrar garantia</Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="linha-garantias" className="mb-14">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="linha-garantias" className="font-display text-lg font-semibold tracking-tight">Garantias nos próximos 12 meses</h2>
        <p className="text-sm text-fg-subtle">
          {upcoming.length === 0 ? "Nenhuma vence neste período" : `${upcoming.length} ${upcoming.length === 1 ? "vence" : "vencem"} neste período`}
          {later > 0 && `, ${later} depois`}
          {expired > 0 && `, ${expired} já ${expired === 1 ? "venceu" : "venceram"}`}
        </p>
      </div>

      <div className="relative h-24 select-none" aria-hidden>
        {/* the window of the alert threshold */}
        <div className="absolute left-0 top-[44px] h-2 rounded-l-full bg-amber/25" style={{ width: `${(Math.min(threshold, span) / span) * 100}%` }} />
        <div className="absolute inset-x-0 top-[47px] h-px bg-ink-700" />
        <div className="absolute left-0 top-[36px] h-6 w-0.5 rounded-full bg-fg" />
        <span className="absolute left-0 top-[68px] text-xs font-medium text-fg">hoje</span>
        {ticks.map((t, i) => (
          <span key={t.label + t.pct} className="absolute top-[68px] -translate-x-1/2 text-xs text-fg-subtle" style={{ left: `${t.pct}%` }}>
            <span className="absolute -top-[24px] left-1/2 h-2 w-px bg-ink-600" />
            <span className={i % 2 === 1 ? "hidden sm:inline" : undefined}>{t.label}</span>
          </span>
        ))}
        {upcoming.map((w, i) => {
          const pct = (w.days / span) * 100;
          const soon = w.days <= threshold;
          const up = i % 2 === 0;
          return (
            <div key={w.id} className="absolute -translate-x-1/2" style={{ left: `${Math.max(1.5, Math.min(98.5, pct))}%`, top: 40 }}>
              <span className={cn("block size-4 rounded-full border-[3px] border-ink-950", soon ? "bg-amber" : "bg-emerald")} />
              <span className={cn("absolute left-1/2 hidden max-w-36 -translate-x-1/2 truncate whitespace-nowrap rounded-md bg-ink-850 px-1.5 py-0.5 text-xs text-fg-muted sm:block", up ? "-top-9" : "top-6 hidden")}>
                {w.device?.name ?? w.provider}
              </span>
            </div>
          );
        })}
      </div>

      {upcoming.length > 0 ? (
        <ul className="mt-4 grid gap-x-8 gap-y-1 sm:grid-cols-2">
          {upcoming.slice(0, 6).map((w) => {
            const soon = w.days <= threshold;
            return (
              <li key={w.id}>
                <Link href={w.device ? `/dashboard/dispositivos/${w.device.id}` : "/dashboard/garantias"} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-ink-900">
                  <span className={cn("size-2.5 shrink-0 rounded-full", soon ? "bg-amber" : "bg-emerald")} aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-sm text-fg">{w.device?.name ?? "Sem equipamento"} <span className="text-fg-subtle">({w.provider})</span></span>
                  <span className={cn("shrink-0 text-sm tabular-nums", soon ? "text-amber" : "text-fg-muted")}>
                    {w.days === 0 ? "hoje" : w.days === 1 ? "amanhã" : `em ${w.days} dias`}
                  </span>
                  <span className="hidden shrink-0 whitespace-nowrap text-right text-sm tabular-nums text-fg-subtle sm:block">{new Date(`${w.ends_on}T00:00:00`).toLocaleDateString("pt-BR")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-fg-muted">
          {warranties.length === 0 ? <>Nenhuma garantia cadastrada ainda. <Link href="/dashboard/garantias" className="text-emerald hover:underline">Cadastrar uma garantia</Link></> : "Nada vence nos próximos 12 meses."}
        </p>
      )}
      <p className="mt-3 flex items-center gap-2 text-xs text-fg-subtle"><span className="inline-block h-2 w-5 rounded-full bg-amber/25" aria-hidden />Faixa de alerta: {threshold} dias antes do vencimento</p>
    </section>
  );
}

/* ------------------------------------------------------------------ Holdings by category */

const SWATCHES = ["#2fbf8a", "#e0b15a", "#8fb3d9", "#e9e3d4", "#c98f6e", "#7d8a84"];

export interface HoldingDevice { id: string; category: string; purchase_price: number | string | null }

/** Total value paid, and how it splits by category. Bar and table say the same thing. */
export function Holdings({ devices }: { devices: HoldingDevice[] }) {
  const total = devices.reduce((s, d) => s + Number(d.purchase_price ?? 0), 0);
  const byCat = new Map<string, { count: number; value: number }>();
  for (const d of devices) {
    const e = byCat.get(d.category) ?? { count: 0, value: 0 };
    e.count += 1;
    e.value += Number(d.purchase_price ?? 0);
    byCat.set(d.category, e);
  }
  let rows: { cat: string; label: string; count: number; value: number }[] = [...byCat.entries()].map(([cat, v]) => ({ cat, label: DEVICE_CATEGORIES[cat as keyof typeof DEVICE_CATEGORIES] ?? cat, ...v }))
    .sort((a, b) => b.value - a.value || b.count - a.count);
  if (rows.length > SWATCHES.length) {
    const head = rows.slice(0, SWATCHES.length - 1);
    const rest = rows.slice(SWATCHES.length - 1);
    rows = [...head, { cat: "other", label: "Outros", count: rest.reduce((s, r) => s + r.count, 0), value: rest.reduce((s, r) => s + r.value, 0) }];
  }
  const withoutPrice = devices.filter((d) => d.purchase_price == null).length;

  return (
    <section aria-labelledby="patrimonio" className="mb-12">
      <h2 id="patrimonio" className="font-display text-lg font-semibold tracking-tight">Seu patrimônio</h2>
      <p className="mt-3 font-display text-4xl font-semibold tracking-tight tabular-nums text-fg"><CountUp value={total} format="money" /></p>
      <p className="mt-1 text-sm text-fg-muted">
        pagos em {devices.length} {devices.length === 1 ? "item" : "itens"}
        {withoutPrice > 0 && `, ${withoutPrice} sem valor informado`}
      </p>

      {total > 0 && (
        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-ink-800" aria-hidden>
          {rows.filter((r) => r.value > 0).map((r, i) => (
            <span key={r.cat} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(r.value / total) * 100}%`, background: SWATCHES[i], marginRight: 2 }} />
          ))}
        </div>
      )}

      <table className="mt-4 w-full text-sm">
        <caption className="sr-only">Valor pago por categoria</caption>
        <thead className="sr-only"><tr><th>Categoria</th><th>Itens</th><th>Valor</th><th>Parte do total</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.cat} className="border-b border-line last:border-0">
              <td className="py-2.5">
                <span className="flex items-center gap-2.5">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: SWATCHES[i] }} aria-hidden />
                  {r.cat !== "other" && <CategoryIcon category={r.cat} className="size-4 text-fg-subtle" />}
                  <span className="text-fg">{r.label}</span>
                </span>
              </td>
              <td className="py-2.5 text-right tabular-nums text-fg-subtle">{r.count} {r.count === 1 ? "item" : "itens"}</td>
              <td className="py-2.5 pl-4 text-right tabular-nums text-fg">{formatMoney(r.value)}</td>
              <td className="w-14 py-2.5 text-right tabular-nums text-fg-subtle">{total > 0 ? `${Math.round((r.value / total) * 100)}%` : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
