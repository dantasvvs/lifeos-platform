import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/misc";
import { formatDate, daysUntil } from "@/lib/utils";
import { dismissAlert } from "@/app/dashboard/garantias/actions";

export interface AlertItem { id: string; title: string; body?: string | null; due_on?: string | null; source: string; kind?: "alert" | "warranty"; href?: string }

export function AlertsList({ items }: { items: AlertItem[] }) {
  if (items.length === 0) return <p className="rounded-xl border border-line px-4 py-5 text-sm text-fg-muted">Nada pendente. Quando uma garantia estiver perto de vencer, o alerta aparece aqui sozinho.</p>;
  return (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {items.map((a) => {
        const d = a.due_on ? daysUntil(a.due_on) : null;
        return (
          <li key={`${a.kind ?? "alert"}-${a.id}`} className="flex items-start gap-3 px-4 py-3">
            <Bell className="mt-0.5 size-4 text-amber" strokeWidth={1.6} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm">{a.href ? <a href={a.href} className="hover:underline">{a.title}</a> : a.title}</p>
              <p className="font-mono text-xs text-fg-subtle">
                {a.due_on ? `${formatDate(a.due_on)}${d !== null ? (d < 0 ? ` · há ${-d} d` : d === 0 ? " · hoje" : ` · em ${d} d`) : ""}` : "Sem data"}
                {a.source === "ai" ? " · sugerido pela IA" : ""}
              </p>
              {a.body && <p className="mt-0.5 text-sm text-fg-muted">{a.body}</p>}
            </div>
            {a.kind === "warranty" ? <Badge tone="amber">Garantia</Badge> : (
              <form action={dismissAlert.bind(null, a.id)}><button type="submit" className="text-xs text-fg-subtle hover:text-fg">Dispensar</button></form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
