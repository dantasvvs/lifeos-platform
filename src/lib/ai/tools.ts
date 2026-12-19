import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { ToolDefinition } from "./provider";
import { daysUntil } from "@/lib/utils";

/**
 * Internal tools the assistant may call. Every executor runs with the *user's*
 * Supabase session, so Row Level Security applies to every query — the model
 * never gets raw SQL or another user's rows. Writes are never executed directly:
 * they create a pending action the user must confirm in the interface.
 */

export interface AIPermissions {
  devices: boolean;
  documents: boolean;
  diagnostics: boolean;
  purchases: boolean;
}

interface ToolContext {
  supabase: SupabaseClient;
  userId: string;
  conversationId: string | null;
  permissions: AIPermissions;
}

type Executor = (args: unknown, ctx: ToolContext) => Promise<unknown>;

interface ToolSpec {
  definition: ToolDefinition;
  permission: keyof AIPermissions | null;
  execute: Executor;
}

const uuid = z.uuid();

function def(name: string, description: string, properties: Record<string, unknown> = {}, required: string[] = []): ToolDefinition {
  return {
    type: "function",
    function: { name, description, parameters: { type: "object", properties, required, additionalProperties: false } },
  };
}

const DEVICE_COLUMNS =
  "id,parent_id,name,category,brand,model,specs,purchase_date,purchase_price,currency,status,condition,notes";

const TOOLS: Record<string, ToolSpec> = {
  get_user_devices: {
    permission: "devices",
    definition: def(
      "get_user_devices",
      "Lista os equipamentos e componentes cadastrados pelo usuário no TECH CENTER. Componentes instalados em outro equipamento têm parent_id.",
      { category: { type: "string", description: "Filtro opcional por categoria (computer, notebook, smartphone, gpu, cpu, ram, ssd, ...)" } },
    ),
    async execute(args, { supabase }) {
      const { category } = z.object({ category: z.string().max(40).optional() }).parse(args ?? {});
      let q = supabase.from("devices").select(DEVICE_COLUMNS).order("created_at", { ascending: false }).limit(100);
      if (category) q = q.eq("category", category);
      const { data, error } = await q;
      if (error) throw error;
      return { count: data.length, devices: data };
    },
  },
  get_device_details: {
    permission: "devices",
    definition: def(
      "get_device_details",
      "Detalhes completos de um equipamento: especificações, componentes instalados, garantias, documentos vinculados e histórico de manutenção.",
      { device_id: { type: "string", description: "UUID do equipamento" } },
      ["device_id"],
    ),
    async execute(args, { supabase, permissions }) {
      const { device_id } = z.object({ device_id: uuid }).parse(args);
      const [device, components, warranties, maintenance, docs] = await Promise.all([
        supabase.from("devices").select(DEVICE_COLUMNS).eq("id", device_id).maybeSingle(),
        supabase.from("devices").select(DEVICE_COLUMNS).eq("parent_id", device_id),
        supabase.from("warranties").select("provider,kind,starts_on,ends_on,coverage").eq("device_id", device_id),
        supabase.from("maintenance_logs").select("performed_at,title,description,cost").eq("device_id", device_id)
          .order("performed_at", { ascending: false }).limit(20),
        permissions.documents
          ? supabase.from("documents").select("title,kind,issued_at,vendor,amount").eq("device_id", device_id)
          : Promise.resolve({ data: null }),
      ]);
      if (!device.data) return { error: "Equipamento não encontrado." };
      return {
        device: device.data,
        components: components.data ?? [],
        warranties: warranties.data ?? [],
        maintenance: maintenance.data ?? [],
        documents: permissions.documents ? docs.data ?? [] : "sem permissão",
      };
    },
  },
  get_user_warranties: {
    permission: "documents",
    definition: def("get_user_warranties", "Lista as garantias do usuário com dias restantes até o vencimento.", {
      only_active: { type: "boolean", description: "Se verdadeiro, retorna apenas garantias ainda vigentes" },
    }),
    async execute(args, { supabase }) {
      const { only_active } = z.object({ only_active: z.boolean().optional() }).parse(args ?? {});
      const { data, error } = await supabase
        .from("warranties").select("id,provider,kind,starts_on,ends_on,coverage,device:devices(id,name)")
        .order("ends_on").limit(100);
      if (error) throw error;
      const rows = data.map((w) => ({ ...w, days_remaining: daysUntil(w.ends_on) }));
      return { warranties: only_active ? rows.filter((w) => w.days_remaining >= 0) : rows };
    },
  },
  get_user_documents: {
    permission: "documents",
    definition: def("get_user_documents", "Lista metadados dos documentos salvos no PROTECT (notas fiscais, comprovantes, manuais).", {
      search: { type: "string", description: "Texto opcional para filtrar por título ou fornecedor" },
    }),
    async execute(args, { supabase }) {
      const { search } = z.object({ search: z.string().max(80).optional() }).parse(args ?? {});
      let q = supabase.from("documents").select("id,title,kind,issued_at,vendor,amount,device:devices(id,name)")
        .order("created_at", { ascending: false }).limit(60);
      if (search) {
        const s = search.replace(/[%,()]/g, " ");
        q = q.or(`title.ilike.%${s}%,vendor.ilike.%${s}%`);
      }
      const { data, error } = await q;
      if (error) throw error;
      return { documents: data };
    },
  },
  get_user_purchases: {
    permission: "purchases",
    definition: def("get_user_purchases", "Lista produtos em análise, lista de desejos, orçamentos e comparações do SMART BUY. Preços foram informados pelo usuário.", {}),
    async execute(_args, { supabase }) {
      const [products, budgets] = await Promise.all([
        supabase.from("products").select("id,name,category,brand,specs,price,currency,store,status,priority,price_checked_at,data_source,target_device_id").limit(80),
        supabase.from("budgets").select("name,amount,currency"),
      ]);
      return { products: products.data ?? [], budgets: budgets.data ?? [], note: "Preços e lojas foram inseridos pelo usuário; não há integração de preços em tempo real." };
    },
  },
  get_user_diagnostics: {
    permission: "diagnostics",
    definition: def("get_user_diagnostics", "Lista diagnósticos do TECH FIX com status, hipóteses e resolução.", {}),
    async execute(_args, { supabase }) {
      const { data, error } = await supabase.from("diagnostics")
        .select("id,category,title,description,status,hypotheses,resolution,updated_at,device:devices(id,name)")
        .order("updated_at", { ascending: false }).limit(30);
      if (error) throw error;
      return { diagnostics: data };
    },
  },
  compare_products: {
    permission: "purchases",
    definition: def(
      "compare_products",
      "Retorna lado a lado os produtos cadastrados informados, com especificações, preços informados pelo usuário e o equipamento-alvo.",
      { product_ids: { type: "array", items: { type: "string" }, description: "2 a 4 UUIDs de produtos" } },
      ["product_ids"],
    ),
    async execute(args, { supabase }) {
      const { product_ids } = z.object({ product_ids: z.array(uuid).min(2).max(4) }).parse(args);
      const { data, error } = await supabase.from("products").select("*").in("id", product_ids);
      if (error) throw error;
      return { products: data, source: "dados informados pelo usuário" };
    },
  },
  generate_report: {
    permission: null,
    definition: def("generate_report", "Gera um resumo numérico do patrimônio tecnológico: totais por categoria, valor investido, garantias vencendo e diagnósticos abertos.", {}),
    async execute(_args, { supabase, permissions }) {
      const [devices, warranties, diags] = await Promise.all([
        permissions.devices ? supabase.from("devices").select("category,purchase_price,status") : Promise.resolve({ data: [] as { category: string; purchase_price: number | null; status: string }[] }),
        permissions.documents ? supabase.from("warranties").select("ends_on") : Promise.resolve({ data: [] as { ends_on: string }[] }),
        permissions.diagnostics ? supabase.from("diagnostics").select("status") : Promise.resolve({ data: [] as { status: string }[] }),
      ]);
      const byCategory: Record<string, { count: number; invested: number }> = {};
      let invested = 0;
      for (const d of devices.data ?? []) {
        const c = (byCategory[d.category] ??= { count: 0, invested: 0 });
        c.count++;
        const p = Number(d.purchase_price ?? 0);
        c.invested += p;
        invested += p;
      }
      const w = (warranties.data ?? []).map((x) => daysUntil(x.ends_on));
      return {
        devices_total: devices.data?.length ?? 0,
        invested_total_brl: Math.round(invested * 100) / 100,
        by_category: byCategory,
        warranties_active: w.filter((d) => d >= 0).length,
        warranties_expiring_30d: w.filter((d) => d >= 0 && d <= 30).length,
        diagnostics_open: (diags.data ?? []).filter((d) => d.status === "open" || d.status === "waiting_user").length,
      };
    },
  },
  create_alert: {
    permission: null,
    definition: def(
      "create_alert",
      "Propõe a criação de um lembrete/alerta. NÃO cria imediatamente: o usuário confirma na interface.",
      {
        title: { type: "string" },
        body: { type: "string" },
        due_on: { type: "string", description: "Data AAAA-MM-DD opcional" },
      },
      ["title"],
    ),
    async execute(args, ctx) {
      const payload = z.object({
        title: z.string().min(1).max(160),
        body: z.string().max(2000).optional(),
        due_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      }).parse(args);
      const { data, error } = await ctx.supabase.from("ai_pending_actions").insert({
        conversation_id: ctx.conversationId,
        action: "create_alert",
        payload,
        summary: `Criar alerta “${payload.title}”${payload.due_on ? ` para ${payload.due_on}` : ""}`,
      }).select("id").single();
      if (error) throw error;
      return { status: "aguardando_confirmacao_do_usuario", pending_action_id: data.id };
    },
  },
  update_device: {
    permission: "devices",
    definition: def(
      "update_device",
      "Propõe alteração em um equipamento (status, condição, notas ou especificações). NÃO altera imediatamente: o usuário confirma na interface.",
      {
        device_id: { type: "string" },
        status: { type: "string", enum: ["active", "in_repair", "stored", "sold", "retired"] },
        condition: { type: "string", enum: ["new", "excellent", "good", "fair", "poor"] },
        notes: { type: "string" },
        specs: { type: "object", description: "Pares chave/valor a acrescentar ou atualizar nas especificações", additionalProperties: { type: "string" } },
      },
      ["device_id"],
    ),
    async execute(args, ctx) {
      const payload = z.object({
        device_id: uuid,
        status: z.enum(["active", "in_repair", "stored", "sold", "retired"]).optional(),
        condition: z.enum(["new", "excellent", "good", "fair", "poor"]).optional(),
        notes: z.string().max(4000).optional(),
        specs: z.record(z.string().max(60), z.string().max(300)).optional(),
      }).parse(args);
      const { data: device } = await ctx.supabase.from("devices").select("id,name").eq("id", payload.device_id).maybeSingle();
      if (!device) return { error: "Equipamento não encontrado." };
      const changes = Object.keys(payload).filter((k) => k !== "device_id");
      if (changes.length === 0) return { error: "Nenhuma alteração informada." };
      const { data, error } = await ctx.supabase.from("ai_pending_actions").insert({
        conversation_id: ctx.conversationId,
        action: "update_device",
        payload,
        summary: `Atualizar ${changes.join(", ")} de “${device.name}”`,
      }).select("id").single();
      if (error) throw error;
      return { status: "aguardando_confirmacao_do_usuario", pending_action_id: data.id };
    },
  },
};

export function toolDefinitions(permissions: AIPermissions): ToolDefinition[] {
  return Object.values(TOOLS)
    .filter((t) => t.permission === null || permissions[t.permission])
    .map((t) => t.definition);
}

export async function runTool(name: string, rawArgs: string, ctx: ToolContext): Promise<unknown> {
  const tool = TOOLS[name];
  if (!tool) return { error: `Ferramenta desconhecida: ${name}` };
  if (tool.permission && !ctx.permissions[tool.permission]) {
    return { error: "O usuário não autorizou o acesso da IA a estes dados. Informe isso e sugira ajustar em Configurações > IA." };
  }
  let args: unknown = {};
  try {
    args = rawArgs ? JSON.parse(rawArgs) : {};
  } catch {
    return { error: "Argumentos inválidos (JSON malformado)." };
  }
  try {
    return await tool.execute(args, ctx);
  } catch (err) {
    if (err instanceof z.ZodError) return { error: "Argumentos inválidos", issues: err.issues.map((i) => i.message) };
    return { error: "Falha ao consultar os dados." };
  }
}

export const TOOL_LABELS: Record<string, string> = {
  get_user_devices: "Consultou equipamentos",
  get_device_details: "Consultou detalhes do equipamento",
  get_user_warranties: "Consultou garantias",
  get_user_documents: "Consultou documentos",
  get_user_purchases: "Consultou compras",
  get_user_diagnostics: "Consultou diagnósticos",
  compare_products: "Comparou produtos",
  generate_report: "Gerou relatório",
  create_alert: "Propôs um alerta",
  update_device: "Propôs alteração em equipamento",
};
