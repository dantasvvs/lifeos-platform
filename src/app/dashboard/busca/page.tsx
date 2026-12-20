import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, ListSkeleton } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Busca" };

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const raw = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  if (!raw) return <p className="text-sm text-fg-subtle">Digite um termo na busca (atalho: /).</p>;
  const q = raw.replace(/[%,()*]/g, " ");
  const { supabase } = await requireUser();
  const like = `%${q}%`;
  const [devices, docs, diags, products, convs] = await Promise.all([
    supabase.from("devices").select("id,name,brand,model").or(`name.ilike.${like},brand.ilike.${like},model.ilike.${like}`).limit(10),
    supabase.from("documents").select("id,title,vendor").or(`title.ilike.${like},vendor.ilike.${like}`).limit(10),
    supabase.from("diagnostics").select("id,title").or(`title.ilike.${like},description.ilike.${like}`).limit(10),
    supabase.from("products").select("id,name,brand").or(`name.ilike.${like},brand.ilike.${like}`).limit(10),
    supabase.from("conversations").select("id,title").ilike("title", like).limit(10),
  ]);
  const groups: Array<[string, Array<{ id: string; label: string; sub?: string | null; href: string }>]> = [
    ["Equipamentos", (devices.data ?? []).map((d) => ({ id: d.id, label: d.name, sub: [d.brand, d.model].filter(Boolean).join(" "), href: `/dashboard/dispositivos/${d.id}` }))],
    ["Documentos", (docs.data ?? []).map((d) => ({ id: d.id, label: d.title, sub: d.vendor, href: `/api/documents/url?id=${d.id}` }))],
    ["Diagnósticos", (diags.data ?? []).map((d) => ({ id: d.id, label: d.title, href: `/dashboard/diagnosticos/${d.id}` }))],
    ["Compras", (products.data ?? []).map((d) => ({ id: d.id, label: d.name, sub: d.brand, href: "/dashboard/compras" }))],
    ["Conversas", (convs.data ?? []).map((d) => ({ id: d.id, label: d.title, href: `/dashboard/ai?c=${d.id}` }))],
  ];
  const total = groups.reduce((s, [, g]) => s + g.length, 0);
  if (!total) return <p className="text-sm text-fg-subtle">Nada encontrado para “{raw}”.</p>;
  return (
    <div className="space-y-8">
      {groups.filter(([, g]) => g.length).map(([title, items]) => (
        <section key={title}>
          <h2 className="label mb-2">{title} · {items.length}</h2>
          <ul data-stagger className="divide-y divide-line rounded-md border border-line">
            {items.map((i) => (
              <li key={i.id}><Link href={i.href} className="flex items-baseline gap-3 px-4 py-2.5 hover:bg-ink-900"><span className="text-sm">{i.label}</span>{i.sub && <span className="font-mono text-xs text-fg-subtle">{i.sub}</span>}</Link></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function BuscaPage(props: PageProps<"/dashboard/busca">) {
  return (
    <>
      <PageHeader title="Busca" crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Busca" }]} />
      <Suspense fallback={<ListSkeleton />}><Results searchParams={props.searchParams} /></Suspense>
    </>
  );
}
