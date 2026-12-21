"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { productSchema, budgetSchema, fieldErrors } from "@/lib/validation";
import { parseSpecs } from "@/lib/utils";
import { compareProducts } from "@/lib/compare";
import { complete, AIConfigError, AIProviderError } from "@/lib/ai/provider";
import { checkAIQuota, recordUsage } from "@/lib/ai/limits";
import { PRODUCT_STATUS } from "@/lib/constants";

export type PState = { error?: string; success?: string; fields?: Record<string, string> } | null;

export async function createProduct(_prev: PState, formData: FormData): Promise<PState> {
  const { supabase, user } = await requireUser();
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { specs, ...rest } = parsed.data;
  const { error } = await supabase.from("products").insert({
    ...rest, specs: parseSpecs(specs), data_source: "user",
    price_checked_at: rest.price !== null ? rest.price_checked_at ?? new Date().toISOString().slice(0, 10) : null,
    user_id: user.id,
  });
  if (error) return { error: "Não foi possível salvar o produto." };
  revalidatePath("/dashboard", "layout");
  return { success: "Produto adicionado." };
}

export async function setProductStatus(id: string, status: keyof typeof PRODUCT_STATUS) {
  const { supabase } = await requireUser();
  if (!(status in PRODUCT_STATUS)) return;
  await supabase.from("products").update({ status }).eq("id", id);
  revalidatePath("/dashboard", "layout");
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/dashboard", "layout");
}

export async function createBudget(_prev: PState, formData: FormData): Promise<PState> {
  const { supabase, user } = await requireUser();
  const parsed = budgetSchema.safeParse({ name: formData.get("name"), amount: formData.get("amount") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { error } = await supabase.from("budgets").insert({ ...parsed.data, user_id: user.id });
  if (error) return { error: "Não foi possível salvar o orçamento." };
  revalidatePath("/dashboard", "layout");
  return { success: "Orçamento salvo." };
}

export async function deleteBudget(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("budgets").delete().eq("id", id);
  revalidatePath("/dashboard", "layout");
}

const idsSchema = z.array(z.uuid()).min(2).max(4);

export async function saveComparison(ids: string[], formData: FormData) {
  const { supabase, user } = await requireUser();
  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success) return;
  const title = String(formData.get("title") ?? "").trim().slice(0, 160) || "Comparação";
  const { data: products } = await supabase.from("products").select("id,name,price,specs").in("id", parsed.data);
  if (!products || products.length < 2) return;
  const result = compareProducts(products.map((p) => ({ id: p.id, name: p.name, price: p.price !== null ? Number(p.price) : null, specs: (p.specs ?? {}) as Record<string, string> })));
  const { data } = await supabase.from("comparisons").insert({ title, product_ids: parsed.data, result: result.summary, user_id: user.id }).select("id").single();
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/compras/comparar?ids=${parsed.data.join(",")}&salvo=${data?.id ?? ""}`);
}

export async function deleteComparison(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("comparisons").delete().eq("id", id);
  revalidatePath("/dashboard", "layout");
}

export async function analyzeComparison(ids: string[], budget: number | null, comparisonId: string | null): Promise<{ text?: string; error?: string }> {
  const { supabase, user } = await requireUser();
  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success) return { error: "Selecione de 2 a 4 produtos." };
  const quota = await checkAIQuota(supabase, user.id);
  if (!quota.ok) return { error: quota.reason };
  const { data: profile } = await supabase.from("profiles").select("ai_allow_purchases,ai_allow_devices").eq("id", user.id).single();
  if (profile && !profile.ai_allow_purchases) return { error: "Você desativou o acesso da IA às compras em Configurações › IA." };

  const { data: products } = await supabase.from("products").select("id,name,category,brand,price,currency,store,specs,price_checked_at,data_source,target_device_id,notes").in("id", parsed.data);
  if (!products?.length) return { error: "Produtos não encontrados." };
  const targetIds = Array.from(new Set(products.map((p) => p.target_device_id).filter(Boolean))) as string[];
  let targets: unknown[] = [];
  if (targetIds.length && profile?.ai_allow_devices !== false) {
    const [{ data: devs }, { data: comps }] = await Promise.all([
      supabase.from("devices").select("id,name,category,brand,model,specs").in("id", targetIds),
      supabase.from("devices").select("parent_id,name,category,brand,model,specs").in("parent_id", targetIds),
    ]);
    targets = (devs ?? []).map((d) => ({ ...d, components: (comps ?? []).filter((c) => c.parent_id === d.id) }));
  }

  try {
    const result = await complete({
      task: "compare",
      temperature: 0.2,
      maxTokens: 1200,
      messages: [
        { role: "system", content: "Você é o analista de compras SMART BUY do Tecnário. Responda em português do Brasil, em Markdown curto. Use APENAS os dados fornecidos. Os preços foram informados pelo usuário (indique isso). Não invente preços, lojas, avaliações ou disponibilidade. Se faltarem dados para concluir (ex.: fonte, uso pretendido), diga quais. Estrutura: **Resumo**, **Compatibilidade** (se houver equipamento-alvo), **Custo-benefício**, **Recomendação** e **O que verificar antes de comprar**." },
        { role: "user", content: JSON.stringify({ orcamento_brl: budget, produtos: products, equipamentos_alvo: targets }) },
      ],
    });
    await recordUsage(supabase, { user_id: user.id, task: "compare", provider: result.provider, model: result.model, prompt_tokens: result.usage.prompt_tokens, completion_tokens: result.usage.completion_tokens });
    const text = typeof result.message.content === "string" ? result.message.content.trim() : "";
    if (comparisonId && /^[0-9a-f-]{36}$/i.test(comparisonId)) await supabase.from("comparisons").update({ ai_summary: text }).eq("id", comparisonId);
    return { text };
  } catch (err) {
    if (err instanceof AIConfigError) return { error: "A IA não está configurada neste ambiente. A comparação acima continua válida." };
    return { error: err instanceof AIProviderError ? err.message : "Falha ao consultar a IA." };
  }
}
