import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Settings2 } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { getAIStatus } from "@/lib/ai/provider";
import { TOOL_LABELS } from "@/lib/ai/tools";
import { getPlan, isUnlimited } from "@/lib/constants";
import { formatDateTime, cn } from "@/lib/utils";
import { Chat, type ChatMsg, type PendingAction } from "./chat";
import { deleteConversation } from "./actions";
import { ConfirmButton } from "@/components/app/confirm-button";

export const metadata: Metadata = { title: "Tecnário AI" };

async function Assistant({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const convId = typeof sp.c === "string" && /^[0-9a-f-]{36}$/i.test(sp.c) ? sp.c : null;
  const prompt = typeof sp.pergunta === "string" ? sp.pergunta.slice(0, 2000) : undefined;

  const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
  const [{ data: conversations }, msgs, pend, { data: profile }, { count: used }] = await Promise.all([
    supabase.from("conversations").select("id,title,updated_at").order("updated_at", { ascending: false }).limit(40),
    convId ? supabase.from("messages").select("id,role,content,tool_calls,model,feedback").eq("conversation_id", convId).in("role", ["user", "assistant"]).order("created_at") : Promise.resolve({ data: [] }),
    convId ? supabase.from("ai_pending_actions").select("id,action,summary,status").eq("conversation_id", convId).eq("status", "pending") : Promise.resolve({ data: [] }),
    supabase.from("profiles").select("plan").eq("id", user.id).single(),
    supabase.from("ai_usage").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", monthStart.toISOString()),
  ]);
  const status = getAIStatus();
  const limit = getPlan(profile?.plan).aiRequestsPerMonth;
  const unlimited = isUnlimited(limit);
  const current = (conversations ?? []).find((c) => c.id === convId);
  const messages: ChatMsg[] = ((msgs.data ?? []) as Array<{ id: string; role: "user" | "assistant"; content: string; tool_calls: string[] | null; model: string | null; feedback: number | null }>)
    .map((m) => ({ id: m.id, role: m.role, content: m.content, tools: m.tool_calls, model: m.model, feedback: m.feedback }));

  return (
    <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
      <aside className="order-2 lg:sticky lg:top-6 lg:order-1 lg:self-start">
        <ButtonLink href="/dashboard/ai" size="sm" className="mb-4 w-full"><Plus className="size-3.5" /> Nova conversa</ButtonLink>
        <h2 className="label mb-2">Histórico</h2>
        {(conversations ?? []).length === 0 ? <p className="text-sm text-fg-subtle">Suas conversas ficam salvas aqui.</p> : (
          <ul className="space-y-px">
            {conversations!.map((c) => (
              <li key={c.id}>
                <Link href={`/dashboard/ai?c=${c.id}`} aria-current={c.id === convId ? "page" : undefined} className={cn("block rounded-sm px-2 py-1.5", c.id === convId ? "bg-ink-800" : "hover:bg-ink-850")}>
                  <span className="block truncate text-sm">{c.title}</span>
                  <span className="font-mono text-xs text-fg-faint">{formatDateTime(c.updated_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 border-t border-line pt-4">
          <p className="label mb-2">Consumo do mês</p>
          <div className="h-1 overflow-hidden rounded-full bg-ink-700" role="progressbar" aria-valuenow={used ?? 0} aria-valuemax={unlimited ? undefined : limit} aria-valuemin={0} aria-label="Solicitações de IA usadas">
            <div className="h-full bg-emerald" style={{ width: unlimited ? "0%" : `${Math.min(100, ((used ?? 0) / limit) * 100)}%` }} />
          </div>
          <p className="mt-1.5 font-mono text-xs text-fg-subtle">{unlimited ? `${used ?? 0} solicitações · sem limite` : `${used ?? 0} / ${limit} solicitações`}</p>
          {status.primary && <p className="mt-3 text-xs text-fg-faint">Modelo: {status.primary.provider} · {status.primary.model}{status.fallback ? ` (reserva: ${status.fallback.provider})` : ""}</p>}
          <Link href="/dashboard/configuracoes/ia" className="mt-3 inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg"><Settings2 className="size-3" /> Permissões e memórias</Link>
        </div>
      </aside>
      <div className="order-1 mx-auto w-full min-w-0 max-w-[52rem] lg:order-2">
        {!status.configured && (
          <div className="mb-6 rounded-md border border-amber/30 bg-amber-soft px-4 py-3 text-sm text-amber" role="status">
            <p className="font-medium">Configuração pendente</p>
            <p className="mt-1 text-amber/90">Nenhum provedor de IA está configurado neste ambiente. Defina <code className="font-mono">AI_PROVIDER</code> e a chave correspondente (por exemplo <code className="font-mono">GEMINI_API_KEY</code>) nas variáveis de ambiente do servidor. Os demais módulos funcionam normalmente.</p>
          </div>
        )}
        {current && (
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
            <h2 className="truncate text-sm font-medium">{current.title}</h2>
            <ConfirmButton action={deleteConversation.bind(null, current.id)} label="Excluir conversa" />
          </div>
        )}
        <Chat
          key={convId ?? "new"}
          conversationId={convId}
          initialMessages={messages}
          initialPending={(pend.data ?? []) as PendingAction[]}
          toolLabels={TOOL_LABELS}
          configured={status.configured}
          initialPrompt={prompt}
        />
      </div>
    </div>
  );
}

export default function AIPage(props: PageProps<"/dashboard/ai">) {
  return (
    <>
      <PageHeader title="Tecnário AI" description="Assistente conectado aos seus dados, com as permissões que você definir." crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Tecnário AI" }]} />
      <Suspense fallback={<Skeleton className="h-96" />}><Assistant searchParams={props.searchParams} /></Suspense>
    </>
  );
}
