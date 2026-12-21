import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GitCompareArrows } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, EmptyState, Badge, PageSkeleton } from "@/components/ui/misc";
import { Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { ButtonLink } from "@/components/ui/button";
import { compareProducts } from "@/lib/compare";
import { formatMoney, formatDate, cn } from "@/lib/utils";
import { saveComparison } from "../actions";
import { AIAnalysis } from "./ai-analysis";

export const metadata: Metadata = { title: "Comparar produtos" };

async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const ids = (typeof sp.ids === "string" ? sp.ids.split(",") : []).filter((x) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 4);
  const savedId = typeof sp.salvo === "string" && /^[0-9a-f-]{36}$/i.test(sp.salvo) ? sp.salvo : null;
  const { supabase } = await requireUser();

  if (ids.length < 2) {
    return <EmptyState icon={GitCompareArrows} say="Escolha de 2 a 4 produtos e eu mostro o que muda entre eles." title="Selecione ao menos dois produtos" description="Em Smart Buy, marque de 2 a 4 produtos em análise e clique em Comparar." action={<ButtonLink href="/dashboard/compras" variant="primary">Ir para Smart Buy</ButtonLink>} />;
  }

  const [{ data: rows }, { data: budgets }, saved] = await Promise.all([
    supabase.from("products").select("*, target:devices(id,name)").in("id", ids),
    supabase.from("budgets").select("id,name,amount").order("created_at"),
    savedId ? supabase.from("comparisons").select("id,title,ai_summary").eq("id", savedId).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const products = ids.map((id) => (rows ?? []).find((r) => r.id === id)).filter(Boolean) as NonNullable<typeof rows>;
  if (products.length < 2) return <EmptyState icon={GitCompareArrows} title="Produtos não encontrados" description="Alguns produtos desta comparação foram removidos. Volte ao Smart Buy e escolha outros." action={<ButtonLink href="/dashboard/compras" variant="primary">Ir para Smart Buy</ButtonLink>} />;

  const budgetId = typeof sp.orcamento === "string" ? sp.orcamento : null;
  const budget = (budgets ?? []).find((b) => b.id === budgetId) ?? null;
  const result = compareProducts(
    products.map((p) => ({ id: p.id, name: p.name, price: p.price !== null ? Number(p.price) : null, specs: (p.specs ?? {}) as Record<string, string> })),
    budget ? Number(budget.amount) : null,
  );
  const cols = `minmax(160px,1fr) repeat(${products.length}, minmax(170px,1fr))`;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <form className="flex items-center gap-2">
          <input type="hidden" name="ids" value={ids.join(",")} />
          {savedId && <input type="hidden" name="salvo" value={savedId} />}
          <label htmlFor="orcamento" className="text-sm text-fg-muted">Orçamento</label>
          <select id="orcamento" name="orcamento" defaultValue={budget?.id ?? ""} className="h-8 rounded-sm border border-ink-700 bg-ink-900 px-2 text-sm">
            <option value="">Nenhum</option>
            {(budgets ?? []).map((b) => <option key={b.id} value={b.id}>{b.name} · {formatMoney(b.amount)}</option>)}
          </select>
          <button className="h-8 rounded-sm border border-ink-700 px-3 text-sm text-fg-muted hover:text-fg">Aplicar</button>
        </form>
        {saved.data ? (
          <p className="text-sm text-fg-muted">Salva como <strong className="text-fg">{saved.data.title}</strong></p>
        ) : (
          <form action={saveComparison.bind(null, ids)} className="flex items-center gap-2">
            <label htmlFor="ctitle" className="sr-only">Nome da comparação</label>
            <Input id="ctitle" name="title" placeholder="Nome da comparação" className="h-8 w-56 text-sm" defaultValue={products.map((p) => p.name.split(" ").slice(0, 2).join(" ")).join(" vs ")} />
            <SubmitButton size="sm" variant="secondary">Salvar no histórico</SubmitButton>
          </form>
        )}
      </div>

      <div className="mb-8 overflow-x-auto rounded-md border border-line">
        <div className="min-w-fit text-sm" role="table" aria-label="Comparação de produtos">
          <div className="grid border-b border-line bg-ink-900" style={{ gridTemplateColumns: cols }} role="row">
            <div className="px-4 py-3 text-fg-subtle" role="columnheader">Produto</div>
            {products.map((p, i) => {
              const s = result.summary[i];
              return (
                <div key={p.id} className="border-l border-line px-4 py-3" role="columnheader">
                  <p className="font-medium text-fg">{p.name}</p>
                  <p className="text-xs text-fg-subtle">{p.brand ?? "—"}{p.target ? ` · para ${(p.target as { name: string }).name}` : ""}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {s.cheapest && <Badge tone="emerald">Menor preço</Badge>}
                    {s.withinBudget === true && <Badge tone="emerald">Cabe no orçamento</Badge>}
                    {s.withinBudget === false && <Badge tone="danger">Acima do orçamento</Badge>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid border-b border-line" style={{ gridTemplateColumns: cols }} role="row">
            <div className="px-4 py-2.5 text-fg-subtle" role="rowheader">Preço informado</div>
            {products.map((p, i) => (
              <div key={p.id} className={cn("border-l border-line px-4 py-2.5", result.summary[i].cheapest && "bg-emerald-soft")} role="cell">
                <span className="font-mono">{formatMoney(p.price, p.currency)}</span>
                <span className="block text-xs text-fg-faint">{p.price !== null ? `por você${p.store ? ` · ${p.store}` : ""}${p.price_checked_at ? ` · ${formatDate(p.price_checked_at)}` : ""}` : "não informado"}</span>
              </div>
            ))}
          </div>
          {result.rows.map((r) => (
            <div key={r.key} className="grid border-b border-line last:border-b-0" style={{ gridTemplateColumns: cols }} role="row">
              <div className="px-4 py-2.5 text-fg-subtle" role="rowheader">
                {r.key}
                {r.direction && <span className="ml-1.5 font-mono text-xs text-fg-faint">{r.direction === "higher" ? "↑ melhor" : "↓ melhor"}</span>}
              </div>
              {r.values.map((v, i) => (
                <div key={i} className={cn("border-l border-line px-4 py-2.5 font-mono", r.best.includes(i) ? "bg-emerald-soft text-emerald" : v ? "text-fg" : "text-fg-faint")} role="cell">{v ?? "—"}</div>
              ))}
            </div>
          ))}
          <div className="grid bg-ink-900" style={{ gridTemplateColumns: cols }} role="row">
            <div className="px-4 py-3 text-fg-subtle" role="rowheader">Vantagens numéricas</div>
            {result.summary.map((s) => (
              <div key={s.id} className="border-l border-line px-4 py-3" role="cell">
                <span className="font-mono text-fg">{s.wins}/{s.comparable}</span>
                {s.valueIndex !== null && <span className="block text-xs text-fg-faint">{s.valueIndex} vantagens por R$ 1.000</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mb-8 text-xs text-fg-subtle">
        Destaques em verde indicam o melhor valor numérico em cada linha, comparando apenas especificações com o mesmo nome. A direção (↑/↓) é inferida pelo nome da característica. Para melhores resultados, use os mesmos nomes de especificação em todos os produtos. <Link href="/dashboard/compras" className="text-fg underline underline-offset-2">Editar produtos</Link>
      </p>
      <AIAnalysis ids={ids} budget={budget ? Number(budget.amount) : null} comparisonId={savedId} initial={saved.data?.ai_summary ?? null} />
    </>
  );
}

export default function CompararPage(props: PageProps<"/dashboard/compras/comparar">) {
  return (
    <>
      <PageHeader title="Comparar produtos" description="Especificações lado a lado, preço informado e verificação de orçamento." crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Smart Buy", href: "/dashboard/compras" }, { label: "Comparar" }]} />
      <Suspense fallback={<PageSkeleton />}><Compare searchParams={props.searchParams} /></Suspense>
    </>
  );
}
