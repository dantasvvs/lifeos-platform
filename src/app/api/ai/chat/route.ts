import { NextResponse, type NextRequest } from "next/server";
import { getUserOrNull } from "@/lib/supabase/server";
import { chatRequestSchema } from "@/lib/validation";
import { getAIStatus, type ChatMessage } from "@/lib/ai/provider";
import { runAssistant } from "@/lib/ai/assistant";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const auth = await getUserOrNull();
  if (!auth) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const { supabase, user } = auth;

  const parsed = chatRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Mensagem inválida" }, { status: 400 });

  if (!getAIStatus().configured) {
    return NextResponse.json({
      code: "not_configured",
      error: "A IA ainda não foi configurada neste ambiente. Um administrador precisa definir AI_PROVIDER e a chave do provedor (veja a documentação de integrações).",
    }, { status: 503 });
  }

  let conversationId = parsed.data.conversationId ?? null;
  if (conversationId) {
    const { data } = await supabase.from("conversations").select("id").eq("id", conversationId).maybeSingle();
    if (!data) return NextResponse.json({ error: "Conversa não encontrada" }, { status: 404 });
  } else {
    const title = parsed.data.message.replace(/\s+/g, " ").slice(0, 70);
    const { data, error } = await supabase.from("conversations").insert({ user_id: user.id, title }).select("id").single();
    if (error) return NextResponse.json({ error: "Falha ao criar conversa" }, { status: 500 });
    conversationId = data.id;
  }

  const { data: userMsg, error: msgErr } = await supabase.from("messages")
    .insert({ user_id: user.id, conversation_id: conversationId, role: "user", content: parsed.data.message })
    .select("id").single();
  if (msgErr) return NextResponse.json({ error: "Falha ao salvar mensagem" }, { status: 500 });

  const { data: recent } = await supabase.from("messages").select("role,content")
    .eq("conversation_id", conversationId).in("role", ["user", "assistant"])
    .order("created_at", { ascending: false }).limit(20);
  const history: ChatMessage[] = (recent ?? []).reverse().map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

  const outcome = await runAssistant({ supabase, userId: user.id, conversationId: conversationId!, history });

  if (!outcome.ok) {
    return NextResponse.json({ conversationId, userMessageId: userMsg.id, code: outcome.code, error: outcome.message }, { status: outcome.code === "quota" ? 429 : 502 });
  }

  const { data: saved } = await supabase.from("messages").insert({
    user_id: user.id, conversation_id: conversationId, role: "assistant", content: outcome.content,
    tool_calls: outcome.toolsUsed.length ? outcome.toolsUsed : null, model: outcome.model,
  }).select("id,created_at").single();
  await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);

  const { data: pending } = outcome.pendingActionIds.length
    ? await supabase.from("ai_pending_actions").select("id,action,summary,status").in("id", outcome.pendingActionIds)
    : { data: [] };

  return NextResponse.json({
    conversationId,
    userMessageId: userMsg.id,
    message: { id: saved?.id, role: "assistant", content: outcome.content, tools: outcome.toolsUsed, model: outcome.model, created_at: saved?.created_at },
    pendingActions: pending ?? [],
  });
}
