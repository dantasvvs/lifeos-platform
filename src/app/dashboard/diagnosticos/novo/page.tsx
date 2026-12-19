import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { NewDiagnosticForm } from "./form";

export const metadata: Metadata = { title: "Novo diagnóstico" };

async function Form() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("devices").select("id,name").order("name");
  return <NewDiagnosticForm devices={data ?? []} />;
}

export default function NovoDiagnosticoPage() {
  return (
    <>
      <PageHeader title="Novo diagnóstico" description="Descreva o problema com suas palavras. Não precisa usar termos técnicos." crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Tech Fix", href: "/dashboard/diagnosticos" }, { label: "Novo" }]} />
      <Suspense fallback={<Skeleton className="h-80 max-w-2xl" />}><Form /></Suspense>
    </>
  );
}
