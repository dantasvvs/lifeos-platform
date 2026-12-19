import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, Boxes, Check, FileText, ShoppingBag, Sparkles, Wallet, Wrench } from "lucide-react";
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
    { label: "Valor investido", value: formatMoney(invested), href: "/dashboard/dispositivos", icon: Wallet },
    { label: "Documentos", value: String(docCount ?? 0), href: "/dashboard/documentos", icon: FileText },
    { label: "Compras em análise", value: String(productCount ?? 0), href: "/dashboard/compras", icon: ShoppingBag },
  ];

  const statRow = (
    <dl className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(({ icon: Icon, ...st }) => (
        <Link key={st.label} href={st.href} className="group rounded-lg border border-line bg-ink-900/40 px-5 py-4 transition-colors hover:border-ink-700 hover:bg-ink-900">
          <dt className="flex items-center gap-2 text-sm text-fg-subtle"><Icon className="size-4" strokeWidth={1.7} aria-hidden />{st.label}</dt>
          <dd className="mt-2 truncate font-mono text-2xl text-fg">{st.value}</dd>
        </Link>
      ))}
    </dl>
  );

  if (list.length === 0) {
    const steps = [
      { t: "Cadastre um equipamento", d: "Comece pelo que você mais usa: o notebook do trabalho ou o celular.", href: "/dashboard/dispositivos?novo=1", cta: "Cadastrar equipamento", icon: Boxes, done: false },
      { t: "Envie a nota fiscal", d: "As datas de garantia passam a ser acompanhadas, com alerta antes do fim.", href: "/dashboard/documentos", cta: "Enviar documento", icon: FileText, done: (docCount ?? 0) > 0 },
      { t: "Pergunte à IA", d: "Ela usa o que você cadastrou para responder, e mostra o que consultou.", href: "/dashboard/ai", cta: "Abrir assistente", icon: Sparkles, done: (convs ?? []).length > 0 },
    ];
    const doneCount = steps.filter((x) => x.done).length;
    return (
      <>
        {statRow}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{firstName ? `Olá, ${firstName}.` : "Olá."} Vamos organizar sua tecnologia.</h2>
            <p className="mt-1 text-sm text-fg-muted">Três passos para o painel ganhar forma.</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-fg-subtle">
            <span className="font-mono">{doneCount} de 3</span>
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-ink-800" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={3} aria-label="Passos concluídos">
              <div className="h-full rounded-full bg-emerald" style={{ width: `${(doneCount / 3) * 100}%` }} />
            </div>
          </div>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, ...st }, i) => (
            <li key={st.t} className={`flex flex-col rounded-lg border p-6 ${i === 0 ? "border-emerald-line bg-emerald-soft/40" : "border-line bg-ink-900/40"}`}>
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-md border border-line bg-ink-950"><Icon className="size-4 text-emerald" strokeWidth={1.7} aria-hidden /></span>
                {st.done
                  ? <span className="inline-flex items-center gap-1 text-xs text-emerald"><Check className="size-3.5" />Concluído</span>
                  : <span className="font-mono text-xs text-fg-subtle">Passo {i + 1}</span>}
              </div>
              <p className="mt-5 text-base font-medium">{st.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{st.d}</p>
              <Link href={st.href} className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-fg hover:text-emerald">{st.cta} <ArrowRight className="size-3.5" /></Link>
            </li>
          ))}
        </ol>
        <section className="mt-12" aria-labelledby="em-breve-aqui">
          <h3 id="em-breve-aqui" className="label mb-3">O que vai aparecer aqui</h3>
          <div className="grid gap-4 lg:grid-cols-2" aria-hidden>
            {[
              { title: "Alertas", icon: BadgeCheck, rows: ["Garantia do notebook vence em 18 dias", "Nota fiscal do monitor sem equipamento vinculado"] },
              { title: "Adicionados recentemente", icon: Boxes, rows: ["Notebook de trabalho · Dell", "Monitor 27\" · LG"] },
            ].map(({ title, icon: Icon, rows }) => (
              <div key={title} className="rounded-lg border border-dashed border-ink-700 p-4">
                <p className="mb-3 flex items-center gap-2 text-sm font-medium text-fg-muted"><Icon className="size-4" strokeWidth={1.7} />{title}</p>
                <ul className="space-y-2">
                  {rows.map((row) => (
                    <li key={row} className="flex items-center gap-3 rounded-md border border-line bg-ink-900/40 px-3 py-2.5 text-sm text-fg-subtle">
                      <span className="size-2 rounded-full bg-ink-600" />{row}
                      <span className="ml-auto font-mono text-2xs uppercase tracking-wider">exemplo</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {sp.senha === "atualizada" && <p role="status" className="mb-6 rounded-md border border-emerald-line bg-emerald-soft px-3 py-2 text-sm text-emerald">Senha atualizada.</p>}
      {statRow}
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
                      <p className="truncate font-mono text-xs text-fg-subtle">{[DEVICE_CATEGORIES[d.category as keyof typeof DEVICE_CATEGORIES], d.brand, d.model].filter(Boolean).join(" · ")}</p>
                    </div>
                    <span className="font-mono text-xs text-fg-muted">{formatMoney(d.purchase_price)}</span>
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
                  <p className="text-sm text-fg-muted">Pergunte algo sobre seus {list.length} equipamentos.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink href={`/dashboard/ai?pergunta=${encodeURIComponent("Faça um resumo do meu patrimônio tecnológico e aponte o que merece atenção.")}`} size="sm"><Sparkles className="size-3.5" /> Resumo do patrimônio</ButtonLink>
                    <ButtonLink href="/dashboard/ai" size="sm" variant="ghost">Abrir assistente</ButtonLink>
                  </div>
                </>
              ) : (
                <p className="text-sm text-amber">Configuração de IA pendente neste ambiente. Os demais módulos funcionam normalmente.</p>
              )}
              {(convs ?? []).length > 0 && (
                <ul className="mt-4 space-y-1 border-t border-line pt-3">
                  {convs!.map((c) => (
                    <li key={c.id} className="flex items-center gap-2 text-sm">
                      <Link href={`/dashboard/ai?c=${c.id}`} className="min-w-0 flex-1 truncate text-fg-muted hover:text-fg">{c.title}</Link>
                      <span className="font-mono text-xs text-fg-faint">{formatDateTime(c.updated_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Section>
          <Section title="Diagnósticos em andamento" action={<Link href="/dashboard/diagnosticos/novo" className="text-xs text-fg-muted hover:text-fg">Novo</Link>}>
            {(diags ?? []).length === 0 ? <p className="rounded-md border border-line px-4 py-5 text-sm text-fg-subtle">Nenhum problema em aberto.</p> : (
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
