import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getUserOrNull } from "@/lib/supabase/server";
import { ownsPath } from "@/lib/storage";
import { complete, parseJsonObject, AIConfigError, AIProviderError, type ContentPart } from "@/lib/ai/provider";
import { checkAIQuota, recordUsage } from "@/lib/ai/limits";

const resultSchema = z.object({
  title: z.string().max(160).nullable().optional(),
  kind: z.enum(["invoice", "receipt", "manual", "warranty", "contract", "other"]).nullable().optional().catch(null),
  issued_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().catch(null),
  vendor: z.string().max(120).nullable().optional(),
  amount: z.number().nonnegative().nullable().optional().catch(null),
  product: z.string().max(200).nullable().optional(),
  warranty_months: z.number().int().min(0).max(240).nullable().optional().catch(null),
  notes: z.string().max(1000).nullable().optional(),
});

const PROMPT = `Extraia dados deste documento (nota fiscal, comprovante, manual, certificado de garantia ou contrato).
Responda SOMENTE com JSON: {"title": string|null, "kind": "invoice"|"receipt"|"manual"|"warranty"|"contract"|"other"|null, "issued_at": "AAAA-MM-DD"|null, "vendor": string|null, "amount": number|null, "product": string|null, "warranty_months": number|null, "notes": string|null}.
Use null para o que não estiver legível ou presente. NÃO invente valores. "amount" é o valor total em reais como número (ex.: 1299.9).`;

export async function POST(request: NextRequest) {
  const auth = await getUserOrNull();
  if (!auth) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const { supabase, user } = auth;

  const body = z.object({ path: z.string().min(1).max(400) }).safeParse(await request.json().catch(() => null));
  if (!body.success || !ownsPath(user.id, body.data.path)) return NextResponse.json({ error: "Arquivo inválido" }, { status: 400 });

  const { data: profile } = await supabase.from("profiles").select("ai_allow_documents").eq("id", user.id).single();
  if (profile && !profile.ai_allow_documents) {
    return NextResponse.json({ error: "Você desativou o acesso da IA a documentos em Configurações › IA." }, { status: 403 });
  }

  const quota = await checkAIQuota(supabase, user.id);
  if (!quota.ok) return NextResponse.json({ error: quota.reason }, { status: 429 });

  const { data: file, error } = await supabase.storage.from("documents").download(body.data.path);
  if (error || !file) return NextResponse.json({ error: "Arquivo não encontrado" }, { status: 404 });

  const type = file.type || "";
  let content: ContentPart[];
  if (type.startsWith("image/")) {
    const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    content = [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url: `data:${type};base64,${b64}` } }];
  } else if (type === "text/plain") {
    content = [{ type: "text", text: `${PROMPT}\n\nDOCUMENTO:\n${(await file.text()).slice(0, 20000)}` }];
  } else {
    return NextResponse.json({
      error: "A leitura automática funciona com imagens (foto ou print) e arquivos de texto. Para PDF, preencha os campos manualmente.",
    }, { status: 415 });
  }

  try {
    const result = await complete({ task: "extract", messages: [{ role: "user", content }], json: true, temperature: 0 });
    await recordUsage(supabase, {
      user_id: user.id, task: "extract", provider: result.provider, model: result.model,
      prompt_tokens: result.usage.prompt_tokens, completion_tokens: result.usage.completion_tokens,
    });
    const parsed = resultSchema.safeParse(parseJsonObject(typeof result.message.content === "string" ? result.message.content : ""));
    if (!parsed.success) return NextResponse.json({ error: "Não foi possível interpretar o documento." }, { status: 422 });
    return NextResponse.json({ data: parsed.data, model: result.model });
  } catch (err) {
    if (err instanceof AIConfigError) return NextResponse.json({ error: err.message, notConfigured: true }, { status: 503 });
    return NextResponse.json({ error: err instanceof AIProviderError ? err.message : "Falha na leitura." }, { status: 502 });
  }
}
