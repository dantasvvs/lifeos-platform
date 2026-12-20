"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { deviceSchema, maintenanceSchema, fieldErrors } from "@/lib/validation";
import { parseSpecs } from "@/lib/utils";
import { ownsPath } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { getPlan } from "@/lib/constants";

export type FormState = { error?: string; success?: string; fields?: Record<string, string> } | null;

function readDevice(formData: FormData) {
  return deviceSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    brand: formData.get("brand") ?? undefined,
    model: formData.get("model") ?? undefined,
    specs: formData.get("specs") ?? "",
    notes: formData.get("notes") ?? undefined,
    purchase_date: formData.get("purchase_date") ?? undefined,
    purchase_price: formData.get("purchase_price") ?? undefined,
    status: formData.get("status") ?? "active",
    condition: formData.get("condition") ?? "",
    parent_id: formData.get("parent_id") ?? undefined,
  });
}

export async function createDevice(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const parsed = readDevice(formData);
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos destacados." };

  const [{ data: profile }, { count }] = await Promise.all([
    supabase.from("profiles").select("plan").eq("id", user.id).single(),
    supabase.from("devices").select("id", { count: "exact", head: true }),
  ]);
  const limit = getPlan(profile?.plan).devices;
  if ((count ?? 0) >= limit) return { error: `Seu plano permite até ${limit} equipamentos.` };

  const imagePath = String(formData.get("image_path") ?? "") || null;
  if (imagePath && !ownsPath(user.id, imagePath)) return { error: "Imagem inválida." };

  const { specs, ...rest } = parsed.data;
  const { data, error } = await supabase
    .from("devices")
    .insert({ ...rest, specs: parseSpecs(specs), image_path: imagePath, user_id: user.id })
    .select("id")
    .single();
  if (error) return { error: "Não foi possível salvar o equipamento." };
  await logActivity(supabase, user.id, "create", "device", data.id, { name: rest.name });
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/dispositivos/${data.id}`);
}

export async function updateDevice(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const parsed = readDevice(formData);
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos destacados." };
  if (parsed.data.parent_id === id) return { error: "Um equipamento não pode estar instalado nele mesmo." };

  const patch: Record<string, unknown> = { ...parsed.data, specs: parseSpecs(parsed.data.specs), condition: parsed.data.condition ?? null };
  const imagePath = String(formData.get("image_path") ?? "");
  if (imagePath) {
    if (!ownsPath(user.id, imagePath)) return { error: "Imagem inválida." };
    const { data: old } = await supabase.from("devices").select("image_path").eq("id", id).single();
    patch.image_path = imagePath;
    if (old?.image_path && old.image_path !== imagePath) await supabase.storage.from("device-images").remove([old.image_path]);
  }

  const { error } = await supabase.from("devices").update(patch).eq("id", id);
  if (error) return { error: "Não foi possível atualizar o equipamento." };
  await logActivity(supabase, user.id, "update", "device", id);
  revalidatePath("/dashboard", "layout");
  return { success: "Alterações salvas." };
}

export async function deleteDevice(id: string) {
  const { supabase, user } = await requireUser();
  const { data: device } = await supabase.from("devices").select("image_path,name").eq("id", id).single();
  if (!device) redirect("/dashboard/dispositivos");
  const { error } = await supabase.from("devices").delete().eq("id", id);
  if (error) throw new Error("Falha ao excluir");
  if (device.image_path) await supabase.storage.from("device-images").remove([device.image_path]);
  await logActivity(supabase, user.id, "delete", "device", id, { name: device.name });
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/dispositivos?excluido=1");
}

export async function addMaintenance(deviceId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const parsed = maintenanceSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? undefined,
    performed_at: formData.get("performed_at"),
    cost: formData.get("cost") ?? undefined,
  });
  if (!parsed.success) return { fields: fieldErrors(parsed.error), error: "Revise os campos." };
  const { error } = await supabase.from("maintenance_logs").insert({ ...parsed.data, device_id: deviceId, user_id: user.id });
  if (error) return { error: "Não foi possível registrar a manutenção." };
  revalidatePath("/dashboard", "layout");
  return { success: "Manutenção registrada." };
}

// The device id is kept in the signature for existing callers; the whole app area is revalidated.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteMaintenance(id: string, _deviceId?: string) {
  const { supabase } = await requireUser();
  await supabase.from("maintenance_logs").delete().eq("id", id);
  revalidatePath("/dashboard", "layout");
}
