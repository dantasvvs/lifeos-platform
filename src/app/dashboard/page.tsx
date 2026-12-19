import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Boxes, FileText, ShoppingBag, Sparkles, Wrench } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, Badge, PageSkeleton } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { AlertsList } from "@/components/app/alerts-list";
import { CategoryTile } from "@/components/app/category-icon";
import { getAlerts } from "@/lib/alerts";
import { getAIStatus } from "@/lib/ai/provider";
import { DEVICE_CATEGORIES, DIAGNOSTIC_STATUS } from "@/lib/constants";
import { formatMoney, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Visão geral" };

async function Overview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("full_name,alert_days_before").eq("id", user.id).single();
  const threshold = profile?.alert_days_before ?? 30;
  const [alerts, { data: devices }, { count: docCount }, { data: diags }, { count: productCount }, { data: convs }] = await Promise.all([
    getAlerts(supabase, threshold),
    supabase.from("devices").select("id,name,category,brand,model,purchase_price,created_at").order("created_at", { ascending: false }),
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("diagnostics").select("id,title,status,updated_at").in("status", ["open", "waiting_user"]).order("updated_at", { ascending: false }).limit(4),
    supabase.from("products").select("id", { count: "exact", head: true }).in("status", ["considering", "wishlist"]),
    supabase.from("conversations").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(3),
  ]);
  const list = devices ?? [];
  const invested = list.reduce((s, d) => s + Number(d.purchase_price ?? 0), 0);
  const firstName = (profile?.full_name ?? "").split(" ")[0];
  const ai = getAIStatus();

  const stats = [
    { label: "Equipamentos", value: String(list.length), href: "/dashboard/dispositivos", icon: Boxes },
    { label: "Valor investido", value: formatMoney(invested), href: "/dashboard/dispositivos", icon: Boxes },
    { label: "Documentos", value: String(docCount ?? 0), href: "/dashboard/documentos", icon: FileText },
    { label: "Compras em análise", value: String(productCount ?? 0), href: "/dashboard/compras", icon: ShoppingBag },
  ];

  if (list.length === 0) {
    return (
      <>
        <h2 className="mb-1 text-lg font-semibold">{firstName ? `Olá, ${firstName}.` : "Olá."} Vamos organizar sua tecnologia.</h2>
        <p className="mb-8 text-sm text-fg-muted">Três passos para o painel ganhar forma:</p>
        <ol className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {[
            ["Cadastre um equipamento", "Comece pelo que você mais usa.", "/dashboard/dispositivos?novo=1", "Cadastrar"],
            ["Envie a nota fiscal", "As datas de garantia passam a ser acompanhadas.", "/dashboard/documentos", "Enviar documento"],
            ["Pergunte à IA", "Ela usa o que você cadastrou para responder.", "/dashboard/ai", "Abrir assistente"],
          ].map(([t, d, href, cta], i) => (
            <li key={t} className="bg-ink-950 p-6">
              <span className="font-mono text-xs text-emerald">0{i + 1}</span>
              <p className="mt-2 font-medium">{t}</p>
              <p className="mt-1 text-[13px] text-fg-subtle">{d}</p>
              <Link href={href} className="mt-4 inline-flex items-center gap-1 text-[13px] text-fg hover:underline">{cta} <ArrowRight className="size-3.5" /></Link>
            </li>
          ))}
        </ol>
      </>
    );
  }

  return (
    <>
      {sp.senha === "atualizada" && <p role="status" className="mb-6 rounded-md border border-emerald-line bg-emerald-soft px-3 py-2 text-[13px] text-emerald">Senha atualizada.</p>}
      <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="bg-ink-950 px-5 py-4 transition-colors hover:bg-ink-900">
            <dt className="text-[12.5px] text-fg-subtle">{s.label}</dt>
            <dd className="mt-1 truncate font-mono text-xl text-fg">{s.value}</dd>
          </Link>
        ))}
      </dl>
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0">
          <Section title="Alertas" action={<Link href="/dashboard/protect" className="text-xs text-fg-muted hover:text-fg">Protect</Link>}>
            <AlertsList items={alerts.slice(0, 6)} />
          </Section>
          <Section title="Adicionados recentemente" action={<Link href="/dashboard/dispositivos" className="text-xs text-fg-muted hover:text-fg">Ver todos</Link>}>
            <ul className="divide-y divide-line rounded-md border border-line">
              {list.slice(0, 5).map((d) => (
                <li key={d.id}>
                  <Link href={`/dashboard/dispositivos/${d.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-900">
                    <CategoryTile category={d.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{d.name}</p>
                      <p className="truncate font-mono text-[11px] text-fg-subtle">{[DEVICE_CATEGORIES[d.category as keyof typeof DEVICE_CATEGORIES], d.brand, d.model].filter(Boolean).join(" · ")}</p>
                    </div>
                    <span className="font-mono text-[12px] text-fg-muted">{formatMoney(d.purchase_price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>
        <div className="min-w-0">
          <Section title="LIFEOS AI">
            <div className="rounded-md border border-line p-4">
              {ai.configured ? (
                <>
                  <p className="text-[13px] text-fg-muted">Pergunte algo sobre seus {list.length} equipamentos.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink href={`/dashboard/ai?pergunta=${encodeURIComponent("Faça um resumo do meu patrimônio tecnológico e aponte o que merece atenção.")}`} size="sm"><Sparkles className="size-3.5" /> Resumo do patrimônio</ButtonLink>
                    <ButtonLink href="/dashboard/ai" size="sm" variant="ghost">Abrir assistente</ButtonLink>
                  </div>
                </>
              ) : (
                <p className="text-[13px] text-amber">Configuração de IA pendente neste ambiente. Os demais módulos funcionam normalmente.</p>
              )}
              {(convs ?? []).length > 0 && (
                <ul className="mt-4 space-y-1 border-t border-line pt-3">
                  {convs!.map((c) => (
                    <li key={c.id} className="flex items-center gap-2 text-[13px]">
                      <Link href={`/dashboard/ai?c=${c.id}`} className="min-w-0 flex-1 truncate text-fg-muted hover:text-fg">{c.title}</Link>
                      <span className="font-mono text-[10.5px] text-fg-faint">{formatDateTime(c.updated_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Section>
          <Section title="Diagnósticos em andamento" action={<Link href="/dashboard/diagnosticos/novo" className="text-xs text-fg-muted hover:text-fg">Novo</Link>}>
            {(diags ?? []).length === 0 ? <p className="rounded-md border border-line px-4 py-5 text-[13px] text-fg-subtle">Nenhum problema em aberto.</p> : (
              <ul className="divide-y divide-line rounded-md border border-line">
                {diags!.map((d) => (
                  <li key={d.id}>
                    <Link href={`/dashboard/diagnosticos/${d.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-900">
                      <Wrench className="size-4 text-fg-subtle" strokeWidth={1.6} aria-hidden />
                      <span className="min-w-0 flex-1 truncate text-sm">{d.title}</span>
                      <Badge tone={d.status === "waiting_user" ? "amber" : "info"}>{DIAGNOSTIC_STATUS[d.status as keyof typeof DIAGNOSTIC_STATUS]}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <>
      <PageHeader title="Visão geral" description="O estado atual da sua tecnologia." />
      <Suspense fallback={<PageSkeleton />}><Overview searchParams={props.searchParams} /></Suspense>
    </>
  );
}
