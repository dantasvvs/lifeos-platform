"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { warrantySchema, alertSchema, fieldErrors } from "@/lib/validation";
import { logActivity } from "@/lib/activity";

export type WState = { error?: string; success?: string; fields?: Record<string, string> } | null;

export async function createWarranty(_prev: WState, formData: FormData): Promise<WState> {
  const { supabase, user } = await requireUser();
  let ends = String(formData.get("ends_on") ?? "");
  const months = Number(formData.get("months") ?? 0);
  const starts = String(formData.get("starts_on") ?? "");
  if (!ends && months > 0 && /^\d{4}-\d{2}-\d{2}$/.test(starts)) {
    const d = new Date(`${starts}T12:00:00`);
    d.setMonth(d.getMonth() + Math.min(months, 240));
    ends = d.toISOString().slice(0, 10);
  }
  const parsed = warrantySchema.safeParse({
    device_id: formData.get("device_id") ?? undefined, document_id: formData.get("document_id") ?? undefined,
    provider: formData.get("provider"), kind: formData.get("kind"), starts_on: starts, ends_on: ends,
    coverage: formData.get("coverage") ?? undefined, contact: formData.get("contact") ?? undefined,
  });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { data, error } = await supabase.from("warranties").insert({ ...parsed.data, user_id: user.id }).select("id").single();
  if (error) return { error: "Não foi possível salvar a garantia." };
  await logActivity(supabase, user.id, "create", "warranty", data.id);
  revalidatePath("/dashboard", "layout");
  return { success: "Garantia registrada." };
}

export async function deleteWarranty(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("warranties").delete().eq("id", id);
  revalidatePath("/dashboard", "layout");
}

export async function createAlert(_prev: WState, formData: FormData): Promise<WState> {
  const { supabase, user } = await requireUser();
  const parsed = alertSchema.safeParse({ title: formData.get("title"), body: formData.get("body") ?? undefined, due_on: formData.get("due_on") ?? undefined });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { error } = await supabase.from("alerts").insert({ ...parsed.data, user_id: user.id, source: "user" });
  if (error) return { error: "Não foi possível criar o alerta." };
  revalidatePath("/dashboard", "layout");
  return { success: "Alerta criado." };
}

export async function dismissAlert(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("alerts").update({ dismissed: true }).eq("id", id);
  revalidatePath("/dashboard", "layout");
}
