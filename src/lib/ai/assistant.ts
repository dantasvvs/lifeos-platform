import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { complete, type ChatMessage, AIConfigError, AIProviderError, type ProviderId } from "./provider";
import { toolDefinitions, runTool, type AIPermissions } from "./tools";
import { checkAIQuota, recordUsage } from "./limits";

const MAX_TOOL_ROUNDS = 5;

export function buildSystemPrompt(opts: {
  name: string | null;
  occupation: string | null;
  memories: string[];
  permissions: AIPermissions;
  today: string;
}) {
  const denied = Object.entries(opts.permissions).filter(([, v]) => !v).map(([k]) => k);
  return [
    "Você é o Tecnário AI, assistente de gestão tecnológica pessoal e profissional dentro da plataforma Tecnário.",
    "Responda em português do Brasil, de forma direta, organizada e prática. Use listas e negrito com moderação.",
    `Data de hoje: ${opts.today}.`,
    opts.name ? `Nome do usuário: ${opts.name}.` : "",
    opts.occupation ? `Ocupação: ${opts.occupation}.` : "",
    "",
    "REGRAS:",
    "1. Antes de recomendar algo sobre equipamentos, compras, garantias, documentos ou diagnósticos do usuário, CONSULTE as ferramentas. Não responda de forma genérica quando houver dados cadastrados relevantes.",
    "2. Nunca invente preços, lojas, disponibilidade, avaliações, especificações ou resultados de ferramentas. Os preços no SMART BUY são informados pelo próprio usuário — diga isso quando usá-los. Para preços atuais, oriente o usuário a verificar em lojas.",
    "3. Quando faltar informação (ex.: orçamento, fonte de alimentação), diga exatamente o que falta e pergunte.",
    "4. Para recomendações de hardware, verifique compatibilidade com os componentes cadastrados (soquete, interface, fonte, gabinete, resolução/uso) e explique o raciocínio.",
    "5. Ferramentas que alteram dados (update_device, create_alert) apenas PROPÕEM a ação; informe que o usuário precisa confirmar na interface.",
    "6. Seja honesto sobre incertezas. Conhecimento de mercado pode estar desatualizado; deixe isso claro quando relevante.",
    denied.length ? `7. O usuário NÃO autorizou acesso a: ${denied.join(", ")}. Não tente acessar esses dados.` : "",
    "",
    opts.memories.length
      ? `MEMÓRIAS AUTORIZADAS PELO USUÁRIO:\n${opts.memories.map((m) => `- ${m}`).join("\n")}`
      : "",
  ].filter((l) => l !== "").join("\n");
}

export type ChatOutcome =
  | { ok: true; content: string; toolsUsed: string[]; provider: ProviderId; model: string; pendingActionIds: string[] }
  | { ok: false; code: "not_configured" | "quota" | "provider_error"; message: string };

export async function runAssistant(opts: {
  supabase: SupabaseClient;
  userId: string;
  conversationId: string;
  history: ChatMessage[];
}): Promise<ChatOutcome> {
  const { supabase, userId, conversationId } = opts;

  const quota = await checkAIQuota(supabase, userId);
  if (!quota.ok) return { ok: false, code: "quota", message: quota.reason };

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", userId).single();
  const permissions: AIPermissions = {
    devices: profile?.ai_allow_devices ?? true,
    documents: profile?.ai_allow_documents ?? true,
    diagnostics: profile?.ai_allow_diagnostics ?? true,
    purchases: profile?.ai_allow_purchases ?? true,
  };

  let memories: string[] = [];
  if (profile?.ai_memory_enabled) {
    const { data } = await supabase.from("memories").select("content").order("created_at", { ascending: false }).limit(30);
    memories = (data ?? []).map((m) => m.content);
  }

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: buildSystemPrompt({
        name: profile?.full_name ?? null,
        occupation: profile?.occupation ?? null,
        memories,
        permissions,
        today: new Date().toISOString().slice(0, 10),
      }),
    },
    ...opts.history,
  ];

  const tools = toolDefinitions(permissions);
  const toolsUsed: string[] = [];
  const pendingActionIds: string[] = [];
  let promptTokens = 0;
  let completionTokens = 0;
  let lastProvider: ProviderId | "none" = "none";
  let lastModel = "";

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      const result = await complete({
        task: "chat",
        messages,
        tools: round < MAX_TOOL_ROUNDS ? tools : undefined,
      });
      lastProvider = result.provider;
      lastModel = result.model;
      promptTokens += result.usage.prompt_tokens;
      completionTokens += result.usage.completion_tokens;

      const calls = result.message.tool_calls;
      if (!calls?.length) {
        const content = typeof result.message.content === "string" ? result.message.content.trim() : "";
        await recordUsage(supabase, {
          user_id: userId, task: "chat", provider: result.provider, model: result.model,
          prompt_tokens: promptTokens, completion_tokens: completionTokens,
        });
        return {
          ok: true,
          content: content || "Não consegui formular uma resposta. Pode reformular a pergunta?",
          toolsUsed, provider: result.provider, model: result.model, pendingActionIds,
        };
      }

      messages.push({ role: "assistant", content: result.message.content ?? "", tool_calls: calls });
      for (const call of calls) {
        toolsUsed.push(call.function.name);
        const output = await runTool(call.function.name, call.function.arguments, {
          supabase, userId, conversationId, permissions,
        });
        const pid = (output as { pending_action_id?: string })?.pending_action_id;
        if (pid) pendingActionIds.push(pid);
        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(output).slice(0, 24_000),
        });
      }
    }
    return { ok: false, code: "provider_error", message: "A IA excedeu o número de consultas permitidas para uma resposta." };
  } catch (err) {
    if (err instanceof AIConfigError) {
      return { ok: false, code: "not_configured", message: err.message };
    }
    await recordUsage(supabase, {
      user_id: userId, task: "chat", provider: lastProvider, model: lastModel || "desconhecido",
      prompt_tokens: promptTokens, completion_tokens: completionTokens, success: false,
      error: err instanceof Error ? err.message.slice(0, 300) : "erro",
    });
    return {
      ok: false,
      code: "provider_error",
      message: err instanceof AIProviderError ? err.message : "Falha inesperada ao gerar a resposta.",
    };
  }
}
