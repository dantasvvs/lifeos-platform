import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { complete, parseJsonObject, AIConfigError, AIProviderError, type ChatMessage } from "./provider";
import { checkAIQuota, recordUsage } from "./limits";
import { DIAGNOSTIC_CATEGORIES } from "@/lib/constants";

export const hypothesisSchema = z.object({
  cause: z.string().min(1).max(300),
  likelihood: z.enum(["alta", "media", "baixa"]).catch("media"),
  status: z.enum(["aberta", "descartada", "confirmada"]).catch("aberta"),
});
export type Hypothesis = z.infer<typeof hypothesisSchema>;

const stepResponseSchema = z.object({
  analysis: z.string().max(3000).default(""),
  hypotheses: z.array(hypothesisSchema).max(8).default([]),
  next: z.object({
    kind: z.enum(["question", "instruction", "solution"]),
    content: z.string().min(1).max(4000),
  }),
  resolved: z.boolean().default(false),
});

const SYSTEM = `Você é o motor de diagnóstico TECH FIX do Tecnário. Conduza um diagnóstico técnico PROGRESSIVO, um passo de cada vez.
Processo: entender o problema → pedir informações relevantes → levantar causas possíveis → propor UMA etapa de teste por vez → receber o resultado → atualizar hipóteses → apresentar solução ou próximos passos.
Regras:
- Cada resposta contém exatamente um próximo passo claro e seguro, com instruções passo a passo quando for uma ação.
- Nunca sugira ações destrutivas (formatar, apagar dados, editar registro, abrir hardware energizado) sem alertar sobre backup e riscos.
- Se o problema exigir assistência técnica presencial, diga isso.
- Seja honesto: não afirme a causa sem evidência.
Responda SOMENTE com JSON válido no formato:
{"analysis":"leitura breve do que se sabe até agora","hypotheses":[{"cause":"...","likelihood":"alta|media|baixa","status":"aberta|descartada|confirmada"}],"next":{"kind":"question|instruction|solution","content":"..."},"resolved":false}`;

export async function advanceDiagnostic(supabase: SupabaseClient, userId: string, diagnosticId: string) {
  const quota = await checkAIQuota(supabase, userId);
  if (!quota.ok) return { ok: false as const, message: quota.reason };

  const { data: diag } = await supabase
    .from("diagnostics").select("*, device:devices(name,category,brand,model,specs)").eq("id", diagnosticId).single();
  if (!diag) return { ok: false as const, message: "Diagnóstico não encontrado." };

  const { data: steps } = await supabase
    .from("diagnostic_steps").select("role,kind,content").eq("diagnostic_id", diagnosticId).order("position");

  const context = [
    `Categoria: ${DIAGNOSTIC_CATEGORIES[diag.category as keyof typeof DIAGNOSTIC_CATEGORIES] ?? diag.category}`,
    `Problema: ${diag.title}`,
    `Descrição: ${diag.description}`,
    diag.device ? `Equipamento cadastrado: ${JSON.stringify(diag.device)}` : "Nenhum equipamento vinculado.",
  ].join("\n");

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM },
    { role: "user", content: context },
    ...(steps ?? []).map<ChatMessage>((s) => ({
      role: s.role === "assistant" ? "assistant" : "user",
      content: s.role === "assistant" ? `[${s.kind}] ${s.content}` : `Resultado/informação do usuário: ${s.content}`,
    })),
  ];

  try {
    const result = await complete({ task: "diagnostic", messages, json: true, temperature: 0.2 });
    await recordUsage(supabase, {
      user_id: userId, task: "diagnostic", provider: result.provider, model: result.model,
      prompt_tokens: result.usage.prompt_tokens, completion_tokens: result.usage.completion_tokens,
    });
    const parsed = stepResponseSchema.safeParse(parseJsonObject(typeof result.message.content === "string" ? result.message.content : ""));
    if (!parsed.success) {
      return { ok: false as const, message: "A IA retornou uma resposta fora do formato esperado. Tente novamente." };
    }
    return { ok: true as const, step: parsed.data };
  } catch (err) {
    if (err instanceof AIConfigError) return { ok: false as const, message: err.message, notConfigured: true };
    return { ok: false as const, message: err instanceof AIProviderError ? err.message : "Falha ao consultar a IA." };
  }
}
