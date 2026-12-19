import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, Skeleton, KeyValue, Badge } from "@/components/ui/misc";
import { getAIStatus } from "@/lib/ai/provider";
import { getPlan, isUnlimited } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import { AISettingsForm, MemoryForm } from "../forms";
import { deleteMemory } from "../actions";

export const metadata: Metadata = { title: "Configurações de IA" };

const TASK = { chat: "Conversa", diagnostic: "Diagnóstico", compare: "Comparação", extract: "Leitura de documento" } as const;

async function Content() {
  const { supabase, user } = await requireUser();
  const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
  const [{ data: p }, { data: memories }, { data: usage }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("memories").select("id,content,created_at").order("created_at", { ascending: false }),
    supabase.from("ai_usage").select("task,model,prompt_tokens,completion_tokens,success,created_at").gte("created_at", monthStart.toISOString()).order("created_at", { ascending: false }).limit(200),
  ]);
  const status = getAIStatus();
  const plan = getPlan(p?.plan);
  const rows = usage ?? [];
  const tokens = rows.reduce((s, r) => s + r.prompt_tokens + r.completion_tokens, 0);

  return (
    <>
      <Section title="Provedor">
        <div className="max-w-2xl">
          <KeyValue items={[
            ["Situação", status.configured ? <Badge key="s" tone="emerald">Configurado</Badge> : <Badge key="s" tone="amber">Pendente</Badge>],
            ["Provedor principal", status.primary ? `${status.primary.provider} · ${status.primary.model}` : "—"],
            ["Reserva (fallback)", status.fallback ? `${status.fallback.provider} · ${status.fallback.model}` : "Não configurada"],
            ["Limite do plano", isUnlimited(plan.aiRequestsPerMonth) ? "Sem limite" : `${plan.aiRequestsPerMonth} solicitações/mês`],
          ]} />
        </div>
      </Section>
      <Section title="O que a IA pode consultar">
        <AISettingsForm initial={{
          ai_memory_enabled: p?.ai_memory_enabled ?? true, ai_allow_devices: p?.ai_allow_devices ?? true,
          ai_allow_documents: p?.ai_allow_documents ?? true, ai_allow_diagnostics: p?.ai_allow_diagnostics ?? true,
          ai_allow_purchases: p?.ai_allow_purchases ?? true,
        }} />
      </Section>
      <Section title={`Memórias · ${memories?.length ?? 0}`}>
        <p className="mb-4 max-w-xl text-[13px] text-fg-subtle">Fatos que você quer que a IA leve em conta em todas as conversas. Somente você cria memórias; a IA não grava nada aqui sozinha.</p>
        {(memories ?? []).length > 0 && (
          <ul className="mb-4 max-w-2xl divide-y divide-line rounded-md border border-line">
            {memories!.map((m) => (
              <li key={m.id} className="flex items-start gap-3 px-4 py-2.5">
                <p className="flex-1 text-sm">{m.content}</p>
                <form action={deleteMemory.bind(null, m.id)}><button className="text-xs text-fg-subtle hover:text-danger">Remover</button></form>
              </li>
            ))}
          </ul>
        )}
        <div className="max-w-2xl"><MemoryForm /></div>
      </Section>
      <Section title={`Consumo deste mês · ${rows.length} solicitações · ${tokens.toLocaleString("pt-BR")} tokens`}>
        {rows.length === 0 ? <p className="text-sm text-fg-subtle">Nenhuma solicitação neste mês.</p> : (
          <div className="max-w-3xl overflow-x-auto rounded-md border border-line">
            <table className="w-full text-[13px]">
              <thead><tr className="border-b border-line text-left text-fg-subtle"><th className="px-4 py-2 font-normal">Quando</th><th className="px-4 py-2 font-normal">Tarefa</th><th className="px-4 py-2 font-normal">Modelo</th><th className="px-4 py-2 text-right font-normal">Tokens</th><th className="px-4 py-2 font-normal">Status</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.slice(0, 50).map((r, i) => (
                  <tr key={i}><td className="px-4 py-2 font-mono text-fg-muted">{formatDateTime(r.created_at)}</td><td className="px-4 py-2">{TASK[r.task as keyof typeof TASK] ?? r.task}</td><td className="px-4 py-2 font-mono text-fg-subtle">{r.model}</td><td className="px-4 py-2 text-right font-mono">{(r.prompt_tokens + r.completion_tokens).toLocaleString("pt-BR")}</td><td className="px-4 py-2">{r.success ? <span className="text-emerald">ok</span> : <span className="text-danger">erro</span>}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}

export default function IAConfigPage() {
  return (
    <>
      <PageHeader title="Inteligência artificial" description="Permissões, memórias autorizadas e consumo." crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Configurações", href: "/dashboard/configuracoes" }, { label: "IA" }]} />
      <Suspense fallback={<Skeleton className="h-96 max-w-2xl" />}><Content /></Suspense>
    </>
  );
}
