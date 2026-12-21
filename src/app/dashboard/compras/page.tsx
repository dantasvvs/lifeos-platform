import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, EmptyState, Badge, ListSkeleton } from "@/components/ui/misc";
import { ConfirmButton } from "@/components/app/confirm-button";
import { PRODUCT_STATUS, DEVICE_CATEGORIES } from "@/lib/constants";
import { formatMoney, formatDate, formatDateTime } from "@/lib/utils";
import { ProductForm, BudgetForm, CompareSelector } from "./forms";
import { setProductStatus, deleteProduct, deleteBudget, deleteComparison } from "./actions";

export const metadata: Metadata = { title: "Smart Buy" };

const ORDER = ["considering", "wishlist", "purchased", "discarded"] as const;

async function Content() {
  const { supabase } = await requireUser();
  const [{ data: products }, { data: budgets }, { data: comparisons }, { data: devices }] = await Promise.all([
    supabase.from("products").select("*, target:devices(id,name)").order("priority").order("created_at", { ascending: false }),
    supabase.from("budgets").select("*").order("created_at"),
    supabase.from("comparisons").select("id,title,product_ids,created_at,ai_summary").order("created_at", { ascending: false }).limit(20),
    supabase.from("devices").select("id,name").is("parent_id", null).order("name"),
  ]);
  const list = products ?? [];
  const active = list.filter((p) => p.status === "considering" || p.status === "wishlist");

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <div className="mb-8"><ProductForm devices={devices ?? []} /></div>
        {active.length >= 2 && <Section title="Comparar lado a lado"><CompareSelector products={active.map((p) => ({ id: p.id, name: p.name }))} /></Section>}
        {list.length === 0 ? (
          <EmptyState icon={ShoppingBag} say="Use o botão Adicionar produto para cadastrar pelo menos duas opções. Aí eu comparo." sample={["Placa de vídeo · opção A · R$ 2.190", "Placa de vídeo · opção B · R$ 2.740"]} title="Nenhum produto em análise" description="Cadastre as opções que você está considerando, com o preço que encontrou. Depois compare lado a lado e peça uma análise de compatibilidade." />
        ) : (
          ORDER.map((status) => {
            const rows = list.filter((p) => p.status === status);
            if (!rows.length) return null;
            return (
              <Section key={status} title={`${PRODUCT_STATUS[status]} · ${rows.length}`}>
                <ul data-stagger className="divide-y divide-line rounded-md border border-line">
                  {rows.map((p) => (
                    <li key={p.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm">
                          <span className="truncate">{p.name}</span>
                          {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Abrir link de ${p.name}`} className="text-fg-subtle hover:text-fg"><ExternalLink className="size-3.5" /></a>}
                          {p.priority === 1 && <Badge tone="amber">Prioridade</Badge>}
                        </p>
                        <p className="truncate font-mono text-xs text-fg-subtle">
                          {[DEVICE_CATEGORIES[p.category as keyof typeof DEVICE_CATEGORIES] ?? p.category, p.brand, p.target ? `para ${(p.target as { name: string }).name}` : null].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                        <span className="text-right">
                          <span className="block font-mono text-sm">{formatMoney(p.price, p.currency)}</span>
                          {p.price !== null && <span className="block text-xs text-fg-faint">informado por você{p.store ? ` · ${p.store}` : ""}{p.price_checked_at ? ` · ${formatDate(p.price_checked_at)}` : ""}</span>}
                        </span>
                        <form className="flex gap-1">
                          {status !== "purchased" && <button formAction={setProductStatus.bind(null, p.id, "purchased")} className="text-xs text-fg-subtle hover:text-emerald">Comprado</button>}
                          {status === "considering" && <button formAction={setProductStatus.bind(null, p.id, "wishlist")} className="text-xs text-fg-subtle hover:text-fg">· Desejos</button>}
                          {status === "wishlist" && <button formAction={setProductStatus.bind(null, p.id, "considering")} className="text-xs text-fg-subtle hover:text-fg">· Analisar</button>}
                          {status !== "discarded" && <button formAction={setProductStatus.bind(null, p.id, "discarded")} className="text-xs text-fg-subtle hover:text-fg">· Descartar</button>}
                        </form>
                        <ConfirmButton action={deleteProduct.bind(null, p.id)} label="Excluir" />
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>
            );
          })
        )}
      </div>
      <aside className="space-y-10">
        <section>
          <h2 className="label mb-3">Orçamentos</h2>
          {(budgets ?? []).length > 0 && (
            <ul data-stagger className="mb-4 divide-y divide-line rounded-md border border-line">
              {budgets!.map((b) => {
                const fits = active.filter((p) => p.price !== null && Number(p.price) <= Number(b.amount)).length;
                return (
                  <li key={b.id} className="px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2"><span className="text-sm">{b.name}</span><span className="font-mono text-sm">{formatMoney(b.amount)}</span></div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-xs text-fg-subtle">{fits} de {active.length} opções cabem</span>
                      <form action={deleteBudget.bind(null, b.id)}><button className="text-xs text-fg-faint hover:text-danger">remover</button></form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <BudgetForm />
        </section>
        <section>
          <h2 className="label mb-3">Histórico de comparações</h2>
          {(comparisons ?? []).length === 0 ? <p className="text-sm text-fg-subtle">Comparações salvas aparecem aqui.</p> : (
            <ul className="space-y-1.5">
              {comparisons!.map((c) => (
                <li key={c.id} className="flex items-center gap-2 text-sm">
                  <Link href={`/dashboard/compras/comparar?ids=${(c.product_ids as string[]).join(",")}&salvo=${c.id}`} className="min-w-0 flex-1 truncate hover:underline">{c.title}</Link>
                  {c.ai_summary && <Badge tone="info">IA</Badge>}
                  <span className="shrink-0 font-mono text-xs text-fg-faint">{formatDateTime(c.created_at)}</span>
                  <form action={deleteComparison.bind(null, c.id)}><button className="text-xs text-fg-faint hover:text-danger" aria-label="Remover comparação">×</button></form>
                </li>
              ))}
            </ul>
          )}
        </section>
        <p className="border-t border-line pt-6 text-xs leading-relaxed text-fg-subtle">
          <strong className="font-medium text-fg-muted">Origem dos dados:</strong> preços, lojas e especificações são inseridos por você. O Tecnário ainda não possui integração com lojas; quando houver, cada valor indicará a fonte e a data da consulta.
        </p>
      </aside>
    </div>
  );
}

export default function ComprasPage() {
  return (
    <>
      <PageHeader title="Smart Buy" description="Produtos em análise, lista de desejos, orçamentos e comparações." crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Smart Buy" }]} />
      <Suspense fallback={<ListSkeleton />}><Content /></Suspense>
    </>
  );
}
