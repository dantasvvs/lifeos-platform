import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Wrench } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, EmptyState, Badge, ListSkeleton } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { DIAGNOSTIC_CATEGORIES, DIAGNOSTIC_STATUS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Tech Fix" };

const TONE = { open: "info", waiting_user: "amber", resolved: "emerald", abandoned: "neutral" } as const;

async function List() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("diagnostics").select("id,title,category,status,updated_at,devices(name)").order("updated_at", { ascending: false });
  const rows = data ?? [];
  if (rows.length === 0) {
    return <EmptyState icon={Wrench} say="Conte o que está acontecendo. Eu sugiro uma etapa de cada vez." sample={["Notebook esquentando · 2 de 5 etapas", "Wi-Fi caindo à noite · resolvido"]} title="Nenhum diagnóstico ainda" description="Descreva um problema — Wi-Fi caindo, computador lento, aplicativo travando — e siga as etapas uma de cada vez." action={<ButtonLink href="/dashboard/diagnosticos/novo" variant="primary">Iniciar diagnóstico</ButtonLink>} />;
  }
  const open = rows.filter((r) => r.status === "open" || r.status === "waiting_user");
  const closed = rows.filter((r) => !(r.status === "open" || r.status === "waiting_user"));
  const render = (list: typeof rows) => (
    <ul data-stagger className="divide-y divide-line rounded-md border border-line">
      {list.map((d) => (
        <li key={d.id}>
          <Link href={`/dashboard/diagnosticos/${d.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-ink-900">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{d.title}</p>
              <p className="font-mono text-xs text-fg-subtle">{DIAGNOSTIC_CATEGORIES[d.category as keyof typeof DIAGNOSTIC_CATEGORIES]}{(d.devices as unknown as { name?: string } | null)?.name ? ` · ${(d.devices as unknown as { name: string }).name}` : ""} · {formatDateTime(d.updated_at)}</p>
            </div>
            <Badge tone={TONE[d.status as keyof typeof TONE]}>{DIAGNOSTIC_STATUS[d.status as keyof typeof DIAGNOSTIC_STATUS]}</Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <section className="mb-10"><h2 className="label mb-3">Em andamento · {open.length}</h2>{open.length ? render(open) : <p className="text-sm text-fg-subtle">Nenhum diagnóstico em andamento.</p>}</section>
      {closed.length > 0 && <section><h2 className="label mb-3">Encerrados · {closed.length}</h2>{render(closed)}</section>}
    </>
  );
}

export default function DiagnosticosPage() {
  return (
    <>
      <PageHeader
        title="Tech Fix"
        description="Diagnóstico técnico guiado. Cada resultado que você informa atualiza as hipóteses."
        crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Tech Fix" }]}
        actions={<ButtonLink href="/dashboard/diagnosticos/novo" variant="primary"><Plus className="size-4" /> Novo diagnóstico</ButtonLink>}
      />
      <Suspense fallback={<ListSkeleton />}><List /></Suspense>
    </>
  );
}
