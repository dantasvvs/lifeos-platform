import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getPlan, isUnlimited } from "@/lib/constants";
import type { AITask, ProviderId } from "./provider";

const PER_MINUTE = 8;

export async function checkAIQuota(supabase: SupabaseClient, userId: string) {
  const { data: profile } = await supabase.from("profiles").select("plan").eq("id", userId).single();
  const limit = getPlan(profile?.plan).aiRequestsPerMonth;
  const unlimited = isUnlimited(limit);

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);
  const minuteAgo = new Date(Date.now() - 60_000).toISOString();

  const [{ count: monthCount }, { count: minuteCount }] = await Promise.all([
    supabase.from("ai_usage").select("id", { count: "exact", head: true })
      .eq("user_id", userId).gte("created_at", monthStart.toISOString()),
    supabase.from("ai_usage").select("id", { count: "exact", head: true })
      .eq("user_id", userId).gte("created_at", minuteAgo),
  ]);

  const used = monthCount ?? 0;
  if (!unlimited && (minuteCount ?? 0) >= PER_MINUTE) {
    return { ok: false as const, reason: "Muitas solicitações em sequência. Aguarde um minuto.", used, limit };
  }
  if (used >= limit) {
    return { ok: false as const, reason: `Limite mensal do plano atingido (${limit} solicitações).`, used, limit };
  }
  return { ok: true as const, used, limit };
}

export async function recordUsage(
  supabase: SupabaseClient,
  row: {
    user_id: string; task: AITask; provider: ProviderId | "none"; model: string;
    prompt_tokens?: number; completion_tokens?: number; success?: boolean; error?: string | null;
  },
) {
  await supabase.from("ai_usage").insert({
    prompt_tokens: 0, completion_tokens: 0, success: true, error: null, ...row,
  });
}
