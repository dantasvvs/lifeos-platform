import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function logActivity(
  supabase: SupabaseClient, userId: string, action: string, entity: string, entityId?: string | null, meta?: Record<string, unknown>,
) {
  await supabase.from("activity_logs").insert({ user_id: userId, action, entity, entity_id: entityId ?? null, meta: meta ?? null });
}
