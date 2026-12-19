import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, CircleHelp, ListChecks, MessageSquare, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, Badge, PageSkeleton } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { ConfirmButton } from "@/components/app/confirm-button";
import { Markdown } from "@/components/app/markdown";
import { DIAGNOSTIC_CATEGORIES, DIAGNOSTIC_STATUS } from "@/lib/constants";
import { PLAYBOOKS } from "@/lib/diagnostic-playbooks";
import { getAIStatus } from "@/lib/ai/provider";
import { formatDateTime, cn } from "@/lib/utils";
import type { Hypothesis } from "@/lib/ai/diagnostic";
import { replyDiagnostic, retryStep, setDiagnosticStatus, deleteDiagnostic } from "../actions";
import { ReplyForm, RetryButton } from "./client";

export const metadata: Metadata = { title: "Diagnóstico" };

const KIND_LABEL: Record<string, string> = { question: "Pergunta", instruction: "Etapa de teste", analysis: "Análise", solution: "Solução proposta", result: "Seu resultado", note: "Nota" };
const LIKELY = { alta: "amber", media: "info", baixa: "neutral" } as const;

async function Detail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireUser();
  const [{ data: diag }, { data: steps }] = await Promise.all([
    supabase.from("diagnostics").select("*, devices(id,name)").eq("id", id).maybeSingle(),
    supabase.from("diagnostic_steps").select("*").eq("diagnostic_id", id).order("position"),
  ]);
  if (!diag) notFound();
  const ai = getAIStatus();
  const hyps = (diag.hypotheses ?? []) as Hypothesis[];
  const closed = diag.status === "resolved" || diag.status === "abandoned";
  const lastIsUser = (steps ?? []).at(-1)?.role === "user";
  const device = diag.devices as { id: string; name: string } | null;
  const aviso = typeof sp.aviso === "string" ? sp.aviso : null;

  return (
    <>
      <PageHeader
        title={diag.title}
        description={`${DIAGNOSTIC_CATEGORIES[diag.category as keyof typeof DIAGNOSTIC_CATEGORIES]} · aberto em ${formatDateTime(diag.created_at)}`}
        crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Tech Fix", href: "/dashboard/diagnosticos" }, { label: diag.title }]}
        actions={<Badge tone={diag.status === "resolved" ? "emerald" : diag.status === "waiting_user" ? "amber" : "neutral"}>{DIAGNOSTIC_STATUS[diag.status as keyof typeof DIAGNOSTIC_STATUS]}</Badge>}
      />
      <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <Section title="Problema relatado">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">{diag.description}</p>
            {device && <p className="mt-2 text-[13px] text-fg-subtle">Equipamento: <Link href={`/dashboard/dispositivos/${device.id}`} className="text-fg underline underline-offset-2">{device.name}</Link></p>}
          </Section>

          {aviso && (
            <p role="status" className="mb-6 rounded-md border border-amber/30 bg-amber-soft px-3 py-2 text-[13px] text-amber">
              A IA não gerou a primeira etapa: {aviso} Você pode seguir o roteiro básico ao lado e registrar os resultados.
            </p>
          )}

          <Section title="Histórico">
            {(steps ?? []).length === 0 ? (
              <p className="text-sm text-fg-subtle">Nenhuma etapa registrada ainda.</p>
            ) : (
              <ol className="relative space-y-4 border-l border-line pl-6">
                {steps!.map((s) => {
                  const Icon = s.role === "user" ? MessageSquare : s.kind === "question" ? CircleHelp : s.kind === "solution" ? CheckCircle2 : s.kind === "analysis" ? Sparkles : ListChecks;
                  return (
                    <li key={s.id} className="relative">
                      <span className={cn("absolute -left-[33px] top-0 grid size-5 place-items-center rounded-full border bg-ink-950", s.role === "user" ? "border-ink-600 text-fg-muted" : s.kind === "solution" ? "border-emerald-line text-emerald" : "border-ink-600 text-fg-subtle")}>
                        <Icon className="size-3" aria-hidden />
                      </span>
                      <p className="label mb-1">{KIND_LABEL[s.kind] ?? s.kind} · {formatDateTime(s.created_at)}</p>
                      <div className={cn("rounded-md px-4 py-3 text-sm leading-relaxed", s.role === "user" ? "bg-ink-850 text-fg" : s.kind === "solution" ? "border border-emerald-line text-fg-muted" : "border border-line text-fg-muted")}>
                        {s.role === "assistant" ? <Markdown text={s.content} /> : <p className="whitespace-pre-wrap">{s.content}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Section>

          {!closed && (
            <Section title="Próximo passo">
              {ai.configured && (lastIsUser || (steps ?? []).length === 0) && <div className="mb-4"><RetryButton action={retryStep.bind(null, id)} /></div>}
              <ReplyForm action={replyDiagnostic.bind(null, id)} aiReady={ai.configured} />
              {!ai.configured && <p className="mt-3 text-xs text-fg-subtle">A IA não está configurada neste ambiente. Os resultados ficam salvos no histórico e você pode continuar depois.</p>}
            </Section>
          )}

          {diag.status === "resolved" && diag.resolution && (
            <Section title="Resolução"><div className="rounded-md border border-emerald-line px-4 py-3 text-sm text-fg-muted"><Markdown text={diag.resolution} /></div></Section>
          )}
        </div>

        <aside className="space-y-8">
          <div>
            <h2 className="label mb-3">Hipóteses</h2>
            {hyps.length === 0 ? <p className="text-[13px] text-fg-subtle">{ai.configured ? "Serão listadas após a análise da IA." : "Disponíveis quando a IA estiver configurada."}</p> : (
              <ul className="space-y-2">
                {hyps.map((h, i) => (
                  <li key={i} className={cn("rounded-md border border-line px-3 py-2.5", h.status === "descartada" && "opacity-50")}>
                    <p className={cn("text-[13px]", h.status === "descartada" && "line-through")}>{h.cause}</p>
                    <div className="mt-1.5 flex gap-1.5">
                      <Badge tone={LIKELY[h.likelihood]}>{h.likelihood === "media" ? "média" : h.likelihood}</Badge>
                      {h.status !== "aberta" && <Badge tone={h.status === "confirmada" ? "emerald" : "neutral"}>{h.status}</Badge>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h2 className="label mb-3">Roteiro básico</h2>
            <p className="mb-2 text-[12px] text-fg-subtle">Verificações iniciais padrão para esta categoria (não geradas por IA).</p>
            <ol className="list-decimal space-y-1.5 pl-4 text-[13px] text-fg-muted">
              {(PLAYBOOKS[diag.category] ?? []).map((p) => <li key={p}>{p}</li>)}
            </ol>
          </div>
          <div className="space-y-3 border-t border-line pt-6">
            {!closed ? (
              <>
                <form action={setDiagnosticStatus.bind(null, id, "resolved")} className="grid gap-2">
                  <label htmlFor="resolution" className="text-[13px] text-fg-muted">O que resolveu?</label>
                  <Textarea id="resolution" name="resolution" rows={2} className="min-h-16" placeholder="Opcional" />
                  <Button type="submit" size="sm" variant="secondary">Marcar como resolvido</Button>
                </form>
                <form action={setDiagnosticStatus.bind(null, id, "abandoned")}><Button type="submit" size="sm" variant="ghost">Arquivar</Button></form>
              </>
            ) : (
              <form action={setDiagnosticStatus.bind(null, id, "open")}><Button type="submit" size="sm">Reabrir diagnóstico</Button></form>
            )}
            <ConfirmButton action={deleteDiagnostic.bind(null, id)} label="Excluir diagnóstico" />
          </div>
        </aside>
      </div>
    </>
  );
}

export default function DiagnosticPage(props: PageProps<"/dashboard/diagnosticos/[id]">) {
  return <Suspense fallback={<PageSkeleton />}><Detail params={props.params} searchParams={props.searchParams} /></Suspense>;
}
