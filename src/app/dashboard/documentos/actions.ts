"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { documentMetaSchema, fieldErrors, ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_BYTES } from "@/lib/validation";
import { ownsPath } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { PLANS, type PlanId } from "@/lib/constants";

export type DocState = { error?: string; success?: string; fields?: Record<string, string> } | null;

export async function createDocument(_prev: DocState, formData: FormData): Promise<DocState> {
  const { supabase, user } = await requireUser();
  const path = String(formData.get("storage_path") ?? "");
  if (!ownsPath(user.id, path)) return { error: "Envie um arquivo antes de salvar." };

  const parsed = documentMetaSchema.safeParse({
    title: formData.get("title"), kind: formData.get("kind"), device_id: formData.get("device_id") ?? undefined,
    issued_at: formData.get("issued_at") ?? undefined, vendor: formData.get("vendor") ?? undefined,
    amount: formData.get("amount") ?? undefined, notes: formData.get("notes") ?? undefined,
  });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };

  const mime = String(formData.get("mime_type") ?? "");
  const size = Number(formData.get("size_bytes") ?? 0);
  if (!ALLOWED_DOCUMENT_TYPES.includes(mime) || size <= 0 || size > MAX_DOCUMENT_BYTES) return { error: "Tipo ou tamanho de arquivo não permitido." };

  // Storage quota per plan
  const [{ data: profile }, { data: sizes }] = await Promise.all([
    supabase.from("profiles").select("plan").eq("id", user.id).single(),
    supabase.from("documents").select("size_bytes"),
  ]);
  const usedMb = (sizes ?? []).reduce((s, d) => s + Number(d.size_bytes ?? 0), 0) / 1048576;
  const limitMb = PLANS[(profile?.plan ?? "free") as PlanId].storageMb;
  if (usedMb + size / 1048576 > limitMb) {
    await supabase.storage.from("documents").remove([path]);
    return { error: `Limite de armazenamento do plano atingido (${limitMb} MB).` };
  }

  let extracted: unknown = null;
  try { extracted = formData.get("extracted") ? JSON.parse(String(formData.get("extracted"))) : null; } catch { extracted = null; }

  const { data: doc, error } = await supabase.from("documents").insert({
    ...parsed.data, storage_path: path, mime_type: mime, size_bytes: size, extracted, user_id: user.id,
  }).select("id").single();
  if (error) return { error: "Não foi possível salvar o documento." };

  // Optional warranty created from the confirmed document data
  if (formData.get("create_warranty") === "on") {
    const starts = String(formData.get("w_starts_on") ?? "");
    const ends = String(formData.get("w_ends_on") ?? "");
    const provider = String(formData.get("w_provider") ?? "").trim() || parsed.data.vendor || "Fabricante";
    if (/^\d{4}-\d{2}-\d{2}$/.test(starts) && /^\d{4}-\d{2}-\d{2}$/.test(ends) && ends >= starts) {
      await supabase.from("warranties").insert({
        user_id: user.id, device_id: parsed.data.device_id, document_id: doc.id, provider: provider.slice(0, 120),
        kind: "manufacturer", starts_on: starts, ends_on: ends,
      });
    }
  }

  await logActivity(supabase, user.id, "create", "document", doc.id);
  revalidatePath("/dashboard", "layout");
  return { success: "Documento salvo." };
}

export async function discardUpload(path: string) {
  const { supabase, user } = await requireUser();
  if (!ownsPath(user.id, path)) return;
  const { count } = await supabase.from("documents").select("id", { count: "exact", head: true }).eq("storage_path", path);
  if (!count) await supabase.storage.from("documents").remove([path]);
}

export async function deleteDocument(id: string) {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("documents").select("storage_path").eq("id", id).single();
  if (!data) return;
  await supabase.from("documents").delete().eq("id", id);
  await supabase.storage.from("documents").remove([data.storage_path]);
  await logActivity(supabase, user.id, "delete", "document", id);
  revalidatePath("/dashboard", "layout");
}
