"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/supabase/server";
import { diagnosticSchema, diagnosticReplySchema, fieldErrors } from "@/lib/validation";
import { advanceDiagnostic } from "@/lib/ai/diagnostic";
import { logActivity } from "@/lib/activity";

export type DState = { error?: string; success?: string; fields?: Record<string, string>; notice?: string } | null;

async function nextPosition(supabase: SupabaseClient, diagnosticId: string) {
  const { data } = await supabase.from("diagnostic_steps").select("position").eq("diagnostic_id", diagnosticId)
    .order("position", { ascending: false }).limit(1).maybeSingle();
  return (data?.position ?? 0) + 1;
}

/** Ask the AI for the next step and persist it. Returns a user-facing notice when the AI is unavailable. */
async function aiStep(supabase: SupabaseClient, userId: string, id: string): Promise<string | undefined> {
  const r = await advanceDiagnostic(supabase, userId, id);
  if (!r.ok) return r.message;
  const pos = await nextPosition(supabase, id);
  const rows = [];
  if (r.step.analysis) rows.push({ diagnostic_id: id, user_id: userId, position: pos, role: "assistant", kind: "analysis", content: r.step.analysis });
  rows.push({ diagnostic_id: id, user_id: userId, position: pos + rows.length, role: "assistant", kind: r.step.next.kind, content: r.step.next.content });
  await supabase.from("diagnostic_steps").insert(rows);
  await supabase.from("diagnostics").update({
    hypotheses: r.step.hypotheses,
    status: r.step.resolved ? "resolved" : "waiting_user",
    resolution: r.step.resolved ? r.step.next.content.slice(0, 4000) : null,
  }).eq("id", id);
  return undefined;
}

export async function createDiagnostic(_prev: DState, formData: FormData): Promise<DState> {
  const { supabase, user } = await requireUser();
  const parsed = diagnosticSchema.safeParse({
    category: formData.get("category"), title: formData.get("title"),
    description: formData.get("description"), device_id: formData.get("device_id") ?? undefined,
  });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { data, error } = await supabase.from("diagnostics").insert({ ...parsed.data, user_id: user.id }).select("id").single();
  if (error) return { error: "Não foi possível iniciar o diagnóstico." };
  await logActivity(supabase, user.id, "create", "diagnostic", data.id);
  const notice = await aiStep(supabase, user.id, data.id);
  revalidatePath("/dashboard/diagnosticos");
  redirect(`/dashboard/diagnosticos/${data.id}${notice ? `?aviso=${encodeURIComponent(notice)}` : ""}`);
}

export async function replyDiagnostic(id: string, _prev: DState, formData: FormData): Promise<DState> {
  const { supabase, user } = await requireUser();
  const parsed = diagnosticReplySchema.safeParse({ content: formData.get("content") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  const { data: diag } = await supabase.from("diagnostics").select("id,status").eq("id", id).single();
  if (!diag) return { error: "Diagnóstico não encontrado." };
  const pos = await nextPosition(supabase, id);
  const { error } = await supabase.from("diagnostic_steps").insert({ diagnostic_id: id, user_id: user.id, position: pos, role: "user", kind: "result", content: parsed.data.content });
  if (error) return { error: "Não foi possível registrar o resultado." };
  await supabase.from("diagnostics").update({ status: "open" }).eq("id", id);
  const useAi = formData.get("use_ai") !== "off";
  const notice = useAi ? await aiStep(supabase, user.id, id) : undefined;
  revalidatePath(`/dashboard/diagnosticos/${id}`);
  return notice ? { notice } : { success: "ok" };
}

export async function retryStep(id: string): Promise<DState> {
  const { supabase, user } = await requireUser();
  const notice = await aiStep(supabase, user.id, id);
  revalidatePath(`/dashboard/diagnosticos/${id}`);
  return notice ? { notice } : { success: "ok" };
}

export async function setDiagnosticStatus(id: string, status: "resolved" | "abandoned" | "open", formData?: FormData) {
  const { supabase } = await requireUser();
  const resolution = formData ? String(formData.get("resolution") ?? "").trim().slice(0, 4000) || null : null;
  await supabase.from("diagnostics").update({ status, ...(status === "resolved" && resolution ? { resolution } : {}) }).eq("id", id);
  revalidatePath(`/dashboard/diagnosticos/${id}`);
  revalidatePath("/dashboard/diagnosticos");
}

export async function deleteDiagnostic(id: string) {
  const { supabase } = await requireUser();
  await supabase.from("diagnostics").delete().eq("id", id);
  revalidatePath("/dashboard/diagnosticos");
  redirect("/dashboard/diagnosticos");
}
