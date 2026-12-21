import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Boxes, Check, FileText, Sparkles, Wrench } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { Section, Badge, PageSkeleton } from "@/components/ui/misc";
import { AlertsList } from "@/components/app/alerts-list";
import { CategoryTile } from "@/components/app/category-icon";
import { Briefing, Holdings, WarrantyTimeline, type BriefingAction, type TimelineWarranty } from "@/components/app/overview-parts";
import { LumiAvatar } from "@/components/lumi/lumi-tip";
import type { LumiPose } from "@/components/lumi/tips";
import { getAlerts } from "@/lib/alerts";
import { getAIStatus } from "@/lib/ai/provider";
import { COMPONENT_CATEGORIES, DEVICE_CATEGORIES, DIAGNOSTIC_STATUS } from "@/lib/constants";
import { cn, daysUntil, formatDateTime, formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Visão geral" };

function greetingFor(firstName: string) {
  const hour = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()));
  const part = hour < 5 ? "Boa noite" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  return firstName ? `${part}, ${firstName}.` : `${part}.`;
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

async function Overview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("full_name,alert_days_before").eq("id", user.id).single();
  const threshold = profile?.alert_days_before ?? 30;
  const [alerts, { data: devices }, { data: warrantyRows }, { count: docCount }, { data: diags }, { count: productCount }, { data: convs }] = await Promise.all([
    getAlerts(supabase, threshold),
    supabase.from("devices").select("id,name,category,brand,model,purchase_price,created_at,parent_id").order("created_at", { ascending: false }),
    supabase.from("warranties").select("id,provider,ends_on,device:devices(id,name)").order("ends_on", { ascending: true }),
    supabase.from("documents").select("id", { count: "exact", head: true }),
    supabase.from("diagnostics").select("id,title,status,updated_at").in("status", ["open", "waiting_user"]).order("updated_at", { ascending: false }).limit(4),
    supabase.from("products").select("id", { count: "exact", head: true }).in("status", ["considering", "wishlist"]),
    supabase.from("conversations").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(3),
  ]);
  const list = devices ?? [];
  const warranties = (warrantyRows ?? []) as unknown as TimelineWarranty[];
  const rawFirst = (profile?.full_name ?? "").trim().split(/\s+/)[0] ?? "";
  const firstName = rawFirst ? rawFirst.charAt(0).toLocaleUpperCase("pt-BR") + rawFirst.slice(1) : "";
  const greeting = greetingFor(firstName);
  const ai = getAIStatus();

  /* ---------------------------------------------------------------- First visit */
  if (list.length === 0) {
    const steps = [
      { t: "Cadastre um equipamento", d: "Comece pelo que você mais usa: o notebook do trabalho ou o celular.", href: "/dashboard/dispositivos?novo=1", cta: "Cadastrar equipamento", icon: Boxes, done: false },
      { t: "Envie a nota fiscal", d: "As datas de garantia passam a ser acompanhadas, com alerta antes do fim.", href: "/dashboard/documentos", cta: "Enviar documento", icon: FileText, done: (docCount ?? 0) > 0 },
      { t: "Converse comigo", d: "Eu uso o que você cadastrou para responder e mostro o que consultei.", href: "/dashboard/ai", cta: "Abrir conversa", icon: Sparkles, done: (convs ?? []).length > 0 },
    ];
    const doneCount = steps.filter((x) => x.done).length;
    return (
      <>
        <Briefing
          greeting={greeting}
          headline="Eu sou o Lumi. Vamos organizar a sua tecnologia?"
          detail="Três passos e este painel passa a mostrar suas garantias, o valor dos seus equipamentos e o que precisa de atenção."
          pose="wave"
          actions={[{ href: "/dashboard/dispositivos?novo=1", label: "Cadastrar o primeiro equipamento", primary: true }]}
        />
        <section aria-labelledby="primeiros-passos" className="max-w-3xl">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 id="primeiros-passos" className="font-display text-lg font-semibold tracking-tight">Primeiros passos</h2>
            <div className="flex items-center gap-3 text-sm text-fg-subtle">
              {doneCount} de 3
              <div className="h-2 w-28 overflow-hidden rounded-full bg-ink-800" role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={3} aria-label="Passos concluídos">
                <div className="h-full rounded-full bg-emerald" style={{ width: `${(doneCount / 3) * 100}%` }} />
              </div>
            </div>
          </div>
          <ol className="relative space-y-3 before:absolute before:bottom-6 before:left-[27px] before:top-6 before:w-px before:bg-ink-700">
            {steps.map(({ icon: Icon, ...st }, i) => (
              <li key={st.t} className="relative grid grid-cols-[56px_1fr] items-start gap-4">
                <span className={cn("relative grid size-14 place-items-center rounded-2xl border", st.done ? "border-emerald-line bg-emerald-soft text-emerald" : i === doneCount ? "border-emerald bg-ink-900 text-emerald" : "border-ink-700 bg-ink-900 text-fg-subtle")}>
                  {st.done ? <Check className="size-5" aria-hidden /> : <Icon className="size-5" strokeWidth={1.7} aria-hidden />}
                </span>
                <div className="rounded-2xl border border-line bg-ink-900/60 px-5 py-4">
                  <p className="text-base font-medium">{st.t}{st.done && <span className="sr-only"> (concluído)</span>}</p>
                  <p className="mt-1 text-sm leading-relaxed text-fg-muted">{st.d}</p>
                  {!st.done && <Link href={st.href} className="mt-3 inline-flex text-sm font-medium text-emerald hover:underline">{st.cta}</Link>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      </>
    );
  }

  /* ---------------------------------------------------------------- What deserves attention */
  const soonest = warranties
    .map((w) => ({ w, d: daysUntil(w.ends_on) }))
    .filter((x) => x.d >= 0 && x.d <= threshold)
    .sort((a, b) => a.d - b.d)[0];
  const userAlerts = alerts.filter((a) => a.kind !== "warranty");
  const openDiags = diags ?? [];
  const covered = new Set(warranties.map((w) => w.device?.id).filter(Boolean));
  const mainDevices = list.filter((d) => !COMPONENT_CATEGORIES.includes(d.category as never));
  const uncovered = mainDevices.filter((d) => !covered.has(d.id));

  let headline: string;
  let detail: string | undefined;
  let pose: LumiPose = "happy";
  let actions: BriefingAction[];
  if (soonest) {
    const name = soonest.w.device?.name ?? soonest.w.provider;
    headline = soonest.d === 0 ? `A garantia de ${name} vence hoje.` : soonest.d === 1 ? `A garantia de ${name} vence amanhã.` : `A garantia de ${name} vence em ${soonest.d} dias.`;
    detail = "Se algo estiver falhando, este é o momento de acionar o garantidor. Os documentos dele estão na página do equipamento.";
    pose = "think";
    actions = [
      { href: soonest.w.device ? `/dashboard/dispositivos/${soonest.w.device.id}` : "/dashboard/garantias", label: "Ver o equipamento", primary: true },
      { href: `/dashboard/ai?pergunta=${encodeURIComponent(`A garantia de ${name} está acabando. O que devo verificar antes?`)}`, label: "Perguntar ao Lumi" },
    ];
  } else if (userAlerts.length > 0) {
    headline = `Você tem ${plural(userAlerts.length, "alerta pendente", "alertas pendentes")}.`;
    detail = userAlerts[0].title;
    pose = "think";
    actions = [{ href: "/dashboard/protect", label: "Ver alertas", primary: true }];
  } else if (openDiags.length > 0) {
    headline = openDiags.length === 1 ? "Tem um diagnóstico esperando por você." : `Tem ${openDiags.length} diagnósticos em andamento.`;
    detail = `Continue de onde parou: ${openDiags[0].title}.`;
    pose = "think";
    actions = [{ href: `/dashboard/diagnosticos/${openDiags[0].id}`, label: "Continuar o diagnóstico", primary: true }];
  } else if (uncovered.length > 0) {
    headline = uncovered.length === 1 ? `${uncovered[0].name} ainda não tem garantia cadastrada.` : `${uncovered.length} equipamentos ainda não têm garantia cadastrada.`;
    detail = "Envie a nota fiscal e eu passo a acompanhar o prazo, com alerta antes do fim.";
    pose = "tip";
    actions = [
      { href: "/dashboard/documentos", label: "Enviar nota fiscal", primary: true },
      { href: "/dashboard/garantias", label: "Cadastrar garantia" },
    ];
  } else {
    headline = "Tudo em dia por aqui.";
    detail = `Nenhuma garantia vence nos próximos ${threshold} dias e não há alertas pendentes.`;
    pose = "wave";
    actions = [
      { href: `/dashboard/ai?pergunta=${encodeURIComponent("Faça um resumo do meu patrimônio tecnológico e aponte o que merece atenção.")}`, label: "Pedir um resumo ao Lumi", primary: true },
      { href: "/dashboard/dispositivos?novo=1", label: "Cadastrar equipamento" },
    ];
  }

  return (
    <>
      {sp.senha === "atualizada" && <p role="status" className="mb-6 rounded-lg border border-emerald-line bg-emerald-soft px-3 py-2 text-sm text-emerald">Senha atualizada.</p>}
      <Briefing greeting={greeting} headline={headline} detail={detail} pose={pose} actions={actions} />

      <WarrantyTimeline warranties={warranties} threshold={threshold} />

      <div className="grid gap-x-14 gap-y-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0">
          <Holdings devices={list} />
          <Section title="Adicionados recentemente" action={<Link href="/dashboard/dispositivos" className="text-sm text-fg-muted hover:text-fg">Ver todos</Link>}>
            <ul className="-mx-2">
              {list.slice(0, 5).map((d) => (
                <li key={d.id}>
                  <Link href={`/dashboard/dispositivos/${d.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-ink-900">
                    <CategoryTile category={d.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{d.name}</p>
                      <p className="truncate text-xs text-fg-subtle">{[DEVICE_CATEGORIES[d.category as keyof typeof DEVICE_CATEGORIES], [d.brand, d.model].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</p>
                    </div>
                    <span className="text-sm tabular-nums text-fg-muted">{formatMoney(d.purchase_price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="min-w-0">
          <Section title="Alertas" action={<Link href="/dashboard/protect" className="text-sm text-fg-muted hover:text-fg">Abrir Protect</Link>}>
            <AlertsList items={alerts.slice(0, 5)} />
          </Section>

          <Section title="Em andamento">
            <ul className="space-y-2">
              <li>
                <Link href="/dashboard/diagnosticos" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 hover:bg-ink-900">
                  <Wrench className="size-4 text-fg-subtle" strokeWidth={1.7} aria-hidden />
                  <span className="flex-1 text-sm">Diagnósticos abertos</span>
                  <span className="font-display text-lg font-semibold tabular-nums">{openDiags.length}</span>
                </Link>
              </li>
              {openDiags.slice(0, 3).map((d) => (
                <li key={d.id}>
                  <Link href={`/dashboard/diagnosticos/${d.id}`} className="flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-ink-900">
                    <span className="min-w-0 flex-1 truncate text-sm text-fg-muted">{d.title}</span>
                    <Badge tone={d.status === "waiting_user" ? "amber" : "info"}>{DIAGNOSTIC_STATUS[d.status as keyof typeof DIAGNOSTIC_STATUS]}</Badge>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/dashboard/compras" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 hover:bg-ink-900">
                  <Boxes className="size-4 text-fg-subtle" strokeWidth={1.7} aria-hidden />
                  <span className="flex-1 text-sm">Compras em análise</span>
                  <span className="font-display text-lg font-semibold tabular-nums">{productCount ?? 0}</span>
                </Link>
              </li>
              <li>
                <Link href="/dashboard/documentos" className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 hover:bg-ink-900">
                  <FileText className="size-4 text-fg-subtle" strokeWidth={1.7} aria-hidden />
                  <span className="flex-1 text-sm">Documentos guardados</span>
                  <span className="font-display text-lg font-semibold tabular-nums">{docCount ?? 0}</span>
                </Link>
              </li>
            </ul>
          </Section>

          <Section title="Conversas com o Lumi">
            <div className="rounded-2xl border border-line bg-ink-900/60 p-4">
              {ai.configured ? (
                <div className="flex items-start gap-3">
                  <LumiAvatar pose="happy" size={44} />
                  <div className="min-w-0">
                    <p className="text-sm text-fg">Pergunte sobre {plural(list.length, "equipamento", "equipamentos")}, garantias ou compras.</p>
                    <Link href="/dashboard/ai" className="mt-2 inline-flex text-sm font-medium text-emerald hover:underline">Nova conversa</Link>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-amber">Configuração de IA pendente neste ambiente. Os demais módulos funcionam normalmente.</p>
              )}
              {(convs ?? []).length > 0 && (
                <ul className="mt-4 space-y-1 border-t border-line pt-3">
                  {convs!.map((c) => (
                    <li key={c.id} className="flex items-center gap-2 text-sm">
                      <Link href={`/dashboard/ai?c=${c.id}`} className="min-w-0 flex-1 truncate text-fg-muted hover:text-fg">{c.title}</Link>
                      <span className="text-xs tabular-nums text-fg-subtle">{formatDateTime(c.updated_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}

function OverviewSkeleton() {
  return (
    <div role="status" aria-label="Carregando">
      <div className="mb-14 flex items-end gap-10">
        <Image src="/lumi/idle.png" alt="" width={120} height={200} className="h-48 w-auto opacity-60" />
        <div className="flex-1 space-y-3 pb-2"><div className="h-4 w-40 rounded bg-ink-800" /><div className="h-9 w-2/3 rounded bg-ink-800" /></div>
      </div>
      <PageSkeleton />
    </div>
  );
}

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return <Suspense fallback={<OverviewSkeleton />}><Overview searchParams={props.searchParams} /></Suspense>;
}
