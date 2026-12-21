import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, EmptyState, Section, ListSkeleton } from "@/components/ui/misc";
import { ConfirmButton } from "@/components/app/confirm-button";
import { WarrantyList, type WarrantyRow } from "@/components/app/warranty-list";
import { daysUntil } from "@/lib/utils";
import { WarrantyForm } from "./forms";
import { deleteWarranty } from "./actions";

export const metadata: Metadata = { title: "Garantias" };

async function Warranties({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const [{ data: rows }, { data: devices }, { data: docs }, { data: profile }] = await Promise.all([
    supabase.from("warranties").select("id,provider,kind,starts_on,ends_on,coverage,contact,device:devices(id,name)").order("ends_on"),
    supabase.from("devices").select("id,name").order("name"),
    supabase.from("documents").select("id,title").order("created_at", { ascending: false }).limit(200),
    supabase.from("profiles").select("alert_days_before").eq("id", user.id).single(),
  ]);
  const threshold = profile?.alert_days_before ?? 30;
  const list = (rows ?? []) as unknown as WarrantyRow[];
  const active = list.filter((w) => daysUntil(w.ends_on) >= 0);
  const expired = list.filter((w) => daysUntil(w.ends_on) < 0).reverse();
  const defaultDevice = typeof sp.dispositivo === "string" ? sp.dispositivo : undefined;

  return (
    <>
      <Section title="Registrar garantia"><WarrantyForm devices={devices ?? []} documents={docs ?? []} defaultDevice={defaultDevice} /></Section>
      {list.length === 0 ? (
        <EmptyState icon={BadgeCheck} say="Registre em Registrar garantia e eu aviso antes de vencer." sample={["Notebook de trabalho · vence em 214 dias", "Desktop · vence em 18 dias"]} title="Nenhuma garantia registrada" description="Registre a garantia de fábrica ou estendida dos seus equipamentos. Você será alertado antes do vencimento." />
      ) : (
        <>
          <Section title={`Vigentes · ${active.length}`}>
            {active.length ? <WarrantyList rows={active} threshold={threshold} actions={(id) => <ConfirmButton action={deleteWarranty.bind(null, id)} label="Excluir" />} /> : <p className="text-sm text-fg-subtle">Nenhuma garantia vigente.</p>}
          </Section>
          {expired.length > 0 && (
            <Section title={`Vencidas · ${expired.length}`}>
              <WarrantyList rows={expired} threshold={threshold} actions={(id) => <ConfirmButton action={deleteWarranty.bind(null, id)} label="Excluir" />} />
            </Section>
          )}
        </>
      )}
    </>
  );
}

export default function GarantiasPage(props: PageProps<"/dashboard/garantias">) {
  return (
    <>
      <PageHeader title="Garantias" description="Prazos de cobertura acompanhados, com destaque para o que vence em breve." crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Protect", href: "/dashboard/protect" }, { label: "Garantias" }]} />
      <Suspense fallback={<ListSkeleton />}><Warranties searchParams={props.searchParams} /></Suspense>
    </>
  );
}
