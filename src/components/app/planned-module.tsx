import Link from "next/link";
import { PageHeader, Badge } from "@/components/ui/misc";

export function PlannedModule({ code, title, purpose, scope, today }: {
  code: string; title: string; purpose: string; scope: string[]; today: { label: string; href: string }[];
}) {
  return (
    <>
      <PageHeader title={title} description={purpose} crumbs={[{ label: "Painel", href: "/dashboard" }, { label: title }]} actions={<Badge>Em desenvolvimento</Badge>} />
      <div className="grid max-w-4xl gap-10 md:grid-cols-2">
        <section>
          <h2 className="label mb-3">Escopo planejado · {code}</h2>
          <ul className="space-y-2 text-sm text-fg-muted">
            {scope.map((s) => <li key={s} className="flex gap-2"><span className="text-fg-faint">—</span>{s}</li>)}
          </ul>
          <p className="mt-6 text-[13px] text-fg-subtle">Este módulo ainda não está disponível. Nenhum dado é coletado ou exibido aqui até o lançamento.</p>
        </section>
        <section>
          <h2 className="label mb-3">Enquanto isso</h2>
          <ul className="divide-y divide-line rounded-md border border-line">
            {today.map((t) => <li key={t.href}><Link href={t.href} className="block px-4 py-3 text-sm hover:bg-ink-900">{t.label}</Link></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
