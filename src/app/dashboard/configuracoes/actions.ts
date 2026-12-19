"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { profileSchema, aiSettingsSchema, memorySchema, fieldErrors } from "@/lib/validation";
import { logActivity } from "@/lib/activity";

export type SState = { error?: string; success?: string; fields?: Record<string, string> } | null;

export async function updateProfile(_prev: SState, formData: FormData): Promise<SState> {
  const { supabase, user } = await requireUser();
  const parsed = profileSchema.safeParse({ full_name: formData.get("full_name"), occupation: formData.get("occupation") ?? undefined, alert_days_before: formData.get("alert_days_before") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: "Não foi possível salvar." };
  await supabase.auth.updateUser({ data: { full_name: parsed.data.full_name } });
  revalidatePath("/dashboard", "layout");
  return { success: "Perfil atualizado." };
}

export async function updateAISettings(_prev: SState, formData: FormData): Promise<SState> {
  const { supabase, user } = await requireUser();
  const parsed = aiSettingsSchema.safeParse({
    ai_memory_enabled: formData.get("ai_memory_enabled") === "on",
    ai_allow_devices: formData.get("ai_allow_devices") === "on",
    ai_allow_documents: formData.get("ai_allow_documents") === "on",
    ai_allow_diagnostics: formData.get("ai_allow_diagnostics") === "on",
    ai_allow_purchases: formData.get("ai_allow_purchases") === "on",
  });
  if (!parsed.success) return { error: "Dados inválidos." };
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: "Não foi possível salvar." };
  await logActivity(supabase, user.id, "update", "ai_settings", null, parsed.data);
  revalidatePath("/dashboard/configuracoes/ia");
  return { success: "Permissões atualizadas." };
}

export async function addMemory(_prev: SState, formData: FormData): Promise<SState> {
  const { supabase, user } = await requireUser();
  const parsed = memorySchema.safeParse({ content: formData.get("content") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  const { count } = await supabase.from("memories").select("id", { count: "exact", head: true });
  if ((count ?? 0) >= 50) return { error: "Limite de 50 memórias. Remova alguma para adicionar." };
  const { error } = await supabase.from("memories").insert({ content: parsed.data.content, user_id: user.id, source: "user" });
  if (error) return { error: "Não foi possível salvar." };
  revalidatePath("/dashboard/configuracoes/ia");
  return { success: "Memória adicionada." };
}

export async function deleteMemory(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("memories").delete().eq("id", id);
  revalidatePath("/dashboard/configuracoes/ia");
}

/** Removes every record the user owns (account itself remains). Files in storage are removed too. */
export async function wipeAllData(_prev: SState, formData: FormData): Promise<SState> {
  const { supabase, user } = await requireUser();
  if (String(formData.get("confirm") ?? "").trim().toUpperCase() !== "APAGAR") return { error: "Digite APAGAR para confirmar." };
  const [{ data: docs }, { data: devs }] = await Promise.all([
    supabase.from("documents").select("storage_path"),
    supabase.from("devices").select("image_path"),
  ]);
  const docPaths = (docs ?? []).map((d) => d.storage_path).filter(Boolean);
  const imgPaths = (devs ?? []).map((d) => d.image_path).filter(Boolean) as string[];
  if (docPaths.length) await supabase.storage.from("documents").remove(docPaths);
  if (imgPaths.length) await supabase.storage.from("device-images").remove(imgPaths);
  for (const t of ["conversations", "memories", "alerts", "comparisons", "products", "budgets", "diagnostics", "warranties", "documents", "maintenance_logs", "devices", "ai_pending_actions"]) {
    await supabase.from(t).delete().eq("user_id", user.id);
  }
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard?dados=apagados");
}
