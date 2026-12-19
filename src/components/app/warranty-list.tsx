import Link from "next/link";
import { Badge } from "@/components/ui/misc";
import { WARRANTY_KINDS } from "@/lib/constants";
import { formatDate, warrantyState, daysUntil } from "@/lib/utils";

export interface WarrantyRow {
  id: string; provider: string; kind: string; starts_on: string; ends_on: string; coverage?: string | null; contact?: string | null;
  device?: { id: string; name: string } | null;
}

export function WarrantyList({ rows, threshold, actions }: { rows: WarrantyRow[]; threshold: number; actions?: (id: string) => React.ReactNode }) {
  return (
    <ul className="divide-y divide-line rounded-md border border-line">
      {rows.map((w) => {
        const s = warrantyState(w.ends_on, threshold);
        const d = daysUntil(w.ends_on);
        const total = Math.max(1, daysUntil(w.ends_on, new Date(`${w.starts_on}T00:00:00`)));
        const elapsed = Math.min(1, Math.max(0, 1 - d / total));
        return (
          <li key={w.id} className="grid gap-3 px-4 py-3.5 sm:grid-cols-[1fr_200px_auto] sm:items-center">
            <div className="min-w-0">
              <p className="truncate text-sm">
                {w.device ? <Link href={`/dashboard/dispositivos/${w.device.id}`} className="hover:underline">{w.device.name}</Link> : <span className="text-fg-muted">Sem equipamento</span>}
                <span className="text-fg-subtle"> · {w.provider}</span>
              </p>
              <p className="font-mono text-[11.5px] text-fg-subtle">{WARRANTY_KINDS[w.kind as keyof typeof WARRANTY_KINDS]} · {formatDate(w.starts_on)} → {formatDate(w.ends_on)}</p>
              {w.contact && <p className="mt-0.5 text-[12px] text-fg-subtle">Contato: {w.contact}</p>}
            </div>
            <div className="flex items-center gap-3">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-ink-700" role="progressbar" aria-valuenow={Math.round(elapsed * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Tempo de garantia decorrido">
                <div className={s === "expired" ? "h-full bg-fg-faint" : s === "expiring" ? "h-full bg-amber" : "h-full bg-emerald"} style={{ width: `${elapsed * 100}%` }} />
              </div>
              <Badge tone={s === "active" ? "emerald" : s === "expiring" ? "amber" : "neutral"}>
                {s === "expired" ? `Vencida há ${-d} d` : d === 0 ? "Vence hoje" : `${d} d`}
              </Badge>
            </div>
            {actions && <div className="justify-self-end">{actions(w.id)}</div>}
          </li>
        );
      })}
    </ul>
  );
}
