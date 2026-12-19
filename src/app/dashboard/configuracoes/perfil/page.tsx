import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, Skeleton, KeyValue } from "@/components/ui/misc";
import { PLANS, type PlanId } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { ProfileForm } from "../forms";

export const metadata: Metadata = { title: "Perfil" };

async function Content() {
  const { supabase, user } = await requireUser();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return (
    <>
      <Section title="Conta">
        <div className="max-w-2xl"><KeyValue items={[["E-mail", user.email ?? "—"], ["Plano", PLANS[(p?.plan ?? "free") as PlanId].name], ["Membro desde", formatDate(user.created_at)], ["Senha", <Link key="s" href="/recuperar-senha" className="underline underline-offset-2">Redefinir por e-mail</Link>]]} /></div>
      </Section>
      <Section title="Dados do perfil">
        <ProfileForm initial={{ full_name: p?.full_name ?? "", occupation: p?.occupation ?? "", alert_days_before: p?.alert_days_before ?? 30 }} />
      </Section>
    </>
  );
}

export default function PerfilPage() {
  return (
    <>
      <PageHeader title="Perfil" crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Configurações", href: "/dashboard/configuracoes" }, { label: "Perfil" }]} />
      <Suspense fallback={<Skeleton className="h-64 max-w-2xl" />}><Content /></Suspense>
    </>
  );
}
