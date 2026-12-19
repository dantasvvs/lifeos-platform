import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, PageSkeleton } from "@/components/ui/misc";
import { AlertsList } from "@/components/app/alerts-list";
import { WarrantyList, type WarrantyRow } from "@/components/app/warranty-list";
import { AlertForm } from "../garantias/forms";
import { getAlerts } from "@/lib/alerts";
import { daysUntil, formatBytes } from "@/lib/utils";

export const metadata: Metadata = { title: "Protect" };

async function Overview() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("alert_days_before").eq("id", user.id).single();
  const threshold = profile?.alert_days_before ?? 30;
  const [alerts, { data: warranties }, { data: docs }] = await Promise.all([
    getAlerts(supabase, threshold),
    supabase.from("warranties").select("id,provider,kind,starts_on,ends_on,contact,device:devices(id,name)").order("ends_on"),
    supabase.from("documents").select("id,size_bytes,device_id"),
  ]);
  const w = (warranties ?? []) as unknown as WarrantyRow[];
  const active = w.filter((x) => daysUntil(x.ends_on) >= 0);
  const soon = active.filter((x) => daysUntil(x.ends_on) <= threshold);
  const bytes = (docs ?? []).reduce((s, d) => s + Number(d.size_bytes ?? 0), 0);
  const unlinked = (docs ?? []).filter((d) => !d.device_id).length;

  const stats: Array<[string, string, string]> = [
    ["Garantias vigentes", String(active.length), "/dashboard/garantias"],
    [`Vencem em ${threshold} dias`, String(soon.length), "/dashboard/garantias"],
    ["Documentos", String(docs?.length ?? 0), "/dashboard/documentos"],
    ["Armazenamento usado", formatBytes(bytes), "/dashboard/documentos"],
  ];

  return (
    <>
      <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-cols-4">
        {stats.map(([k, v, href]) => (
          <Link key={k} href={href} className="bg-ink-950 px-5 py-4 hover:bg-ink-900">
            <dt className="text-[12.5px] text-fg-subtle">{k}</dt>
            <dd className="mt-1 font-mono text-xl text-fg">{v}</dd>
          </Link>
        ))}
      </dl>
      <div className="grid gap-10 lg:grid-cols-2">
        <Section title="Alertas" action={<span className="font-mono text-[11px] text-fg-faint">antecedência: {threshold} d</span>}>
          <AlertsList items={alerts} />
          <div className="mt-4"><AlertForm /></div>
        </Section>
        <Section title="Próximos vencimentos" action={<Link href="/dashboard/garantias" className="inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg">Todas <ArrowRight className="size-3" /></Link>}>
          {active.length ? <WarrantyList rows={active.slice(0, 6)} threshold={threshold} /> : <p className="rounded-md border border-line px-4 py-6 text-sm text-fg-subtle">Nenhuma garantia vigente registrada. <Link href="/dashboard/garantias" className="text-fg underline underline-offset-2">Registrar</Link></p>}
          {unlinked > 0 && <p className="mt-4 text-[13px] text-fg-subtle">{unlinked} documento(s) sem equipamento vinculado. <Link href="/dashboard/documentos" className="text-fg underline underline-offset-2">Organizar</Link></p>}
        </Section>
      </div>
    </>
  );
}

export default function ProtectPage() {
  return (
    <>
      <PageHeader
        title="Protect"
        description="Central de garantias, documentos e alertas."
        crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Protect" }]}
      />
      <Suspense fallback={<PageSkeleton />}><Overview /></Suspense>
    </>
  );
}
