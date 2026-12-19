import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getUserOrNull } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity";

const bodySchema = z.object({ id: z.uuid(), decision: z.enum(["confirm", "reject"]) });

const updateDevicePayload = z.object({
  device_id: z.uuid(),
  status: z.enum(["active", "in_repair", "stored", "sold", "retired"]).optional(),
  condition: z.enum(["new", "excellent", "good", "fair", "poor"]).optional(),
  notes: z.string().max(4000).optional(),
  specs: z.record(z.string().max(60), z.string().max(300)).optional(),
});
const createAlertPayload = z.object({ title: z.string().min(1).max(160), body: z.string().max(2000).optional(), due_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() });

/** The user — never the model — confirms or rejects an action proposed by the assistant. */
export async function POST(request: NextRequest) {
  const auth = await getUserOrNull();
  if (!auth) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const { supabase, user } = auth;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });

  const { data: pa } = await supabase.from("ai_pending_actions").select("*").eq("id", parsed.data.id).eq("status", "pending").maybeSingle();
  if (!pa) return NextResponse.json({ error: "Ação não encontrada ou já resolvida" }, { status: 404 });

  if (parsed.data.decision === "reject") {
    await supabase.from("ai_pending_actions").update({ status: "rejected", resolved_at: new Date().toISOString() }).eq("id", pa.id);
    return NextResponse.json({ status: "rejected" });
  }

  if (pa.action === "update_device") {
    const p = updateDevicePayload.safeParse(pa.payload);
    if (!p.success) return NextResponse.json({ error: "Dados da ação inválidos" }, { status: 422 });
    const { data: device } = await supabase.from("devices").select("specs").eq("id", p.data.device_id).maybeSingle();
    if (!device) return NextResponse.json({ error: "Equipamento não encontrado" }, { status: 404 });
    const patch: Record<string, unknown> = {};
    if (p.data.status) patch.status = p.data.status;
    if (p.data.condition) patch.condition = p.data.condition;
    if (p.data.notes !== undefined) patch.notes = p.data.notes;
    if (p.data.specs) patch.specs = { ...(device.specs as Record<string, string>), ...p.data.specs };
    const { error } = await supabase.from("devices").update(patch).eq("id", p.data.device_id);
    if (error) return NextResponse.json({ error: "Falha ao atualizar" }, { status: 500 });
    await logActivity(supabase, user.id, "ai_update", "device", p.data.device_id);
  } else if (pa.action === "create_alert") {
    const p = createAlertPayload.safeParse(pa.payload);
    if (!p.success) return NextResponse.json({ error: "Dados da ação inválidos" }, { status: 422 });
    const { error } = await supabase.from("alerts").insert({ ...p.data, user_id: user.id, source: "ai" });
    if (error) return NextResponse.json({ error: "Falha ao criar alerta" }, { status: 500 });
  }

  await supabase.from("ai_pending_actions").update({ status: "confirmed", resolved_at: new Date().toISOString() }).eq("id", pa.id);
  return NextResponse.json({ status: "confirmed" });
}
