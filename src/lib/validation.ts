import { z } from "zod";
import {
  DEVICE_CATEGORIES, DEVICE_STATUS, DEVICE_CONDITION, DOCUMENT_KINDS, WARRANTY_KINDS,
  DIAGNOSTIC_CATEGORIES, PRODUCT_STATUS,
} from "@/lib/constants";

const keys = <T extends Record<string, unknown>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const optText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => (v ? v : null));

const optDate = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Data inválida");

const optMoney = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? Number(v.replace(/\./g, "").replace(",", ".")) : null))
  .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v < 1e10), "Valor inválido");

const optUuid = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || z.uuid().safeParse(v).success, "Referência inválida");

export const credentialsSchema = z.object({
  email: z.email("Informe um e-mail válido").trim().toLowerCase(),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres").max(72),
});

export const signupSchema = credentialsSchema.extend({
  full_name: z.string().trim().min(2, "Informe seu nome").max(120),
  accept: z.literal("on", { error: "É necessário aceitar os termos" }),
});

export const deviceSchema = z.object({
  name: z.string().trim().min(1, "Informe um nome").max(120),
  category: z.enum(keys(DEVICE_CATEGORIES)),
  brand: optText(80),
  model: optText(120),
  specs: z.string().max(8000).optional().default(""),
  notes: optText(4000),
  purchase_date: optDate,
  purchase_price: optMoney,
  status: z.enum(keys(DEVICE_STATUS)).default("active"),
  condition: z.enum(keys(DEVICE_CONDITION)).optional().or(z.literal("").transform(() => undefined)),
  parent_id: optUuid,
});

export const maintenanceSchema = z.object({
  title: z.string().trim().min(1, "Descreva o serviço").max(160),
  description: optText(4000),
  performed_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  cost: optMoney,
});

export const warrantySchema = z
  .object({
    device_id: optUuid,
    document_id: optUuid,
    provider: z.string().trim().min(1, "Informe quem oferece a garantia").max(120),
    kind: z.enum(keys(WARRANTY_KINDS)),
    starts_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data de início inválida"),
    ends_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data de término inválida"),
    coverage: optText(2000),
    contact: optText(300),
  })
  .refine((w) => w.ends_on >= w.starts_on, { message: "O término precisa ser após o início", path: ["ends_on"] });

export const documentMetaSchema = z.object({
  title: z.string().trim().min(1, "Informe um título").max(160),
  kind: z.enum(keys(DOCUMENT_KINDS)),
  device_id: optUuid,
  issued_at: optDate,
  vendor: optText(120),
  amount: optMoney,
  notes: optText(4000),
});

export const ALLOWED_DOCUMENT_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain"];
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const productSchema = z.object({
  name: z.string().trim().min(1, "Informe o produto").max(160),
  category: z.string().trim().min(1).max(40),
  brand: optText(80),
  specs: z.string().max(8000).optional().default(""),
  price: optMoney,
  store: optText(120),
  url: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || /^https?:\/\//i.test(v), "Use um endereço http(s)"),
  price_checked_at: optDate,
  status: z.enum(keys(PRODUCT_STATUS)).default("considering"),
  priority: z.coerce.number().int().min(1).max(3).default(2),
  target_device_id: optUuid,
  notes: optText(4000),
});

export const budgetSchema = z.object({
  name: z.string().trim().min(1).max(120),
  amount: optMoney.refine((v) => v !== null, "Informe o valor"),
});

export const diagnosticSchema = z.object({
  category: z.enum(keys(DIAGNOSTIC_CATEGORIES)),
  title: z.string().trim().min(3, "Resuma o problema").max(160),
  description: z.string().trim().min(10, "Descreva com um pouco mais de detalhe").max(4000),
  device_id: optUuid,
});

export const diagnosticReplySchema = z.object({
  content: z.string().trim().min(1, "Escreva o resultado").max(4000),
});

export const alertSchema = z.object({
  title: z.string().trim().min(1).max(160),
  body: optText(2000),
  due_on: optDate,
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  occupation: optText(120),
  alert_days_before: z.coerce.number().int().min(1).max(365),
});

export const aiSettingsSchema = z.object({
  ai_memory_enabled: z.boolean(),
  ai_allow_devices: z.boolean(),
  ai_allow_documents: z.boolean(),
  ai_allow_diagnostics: z.boolean(),
  ai_allow_purchases: z.boolean(),
});

export const memorySchema = z.object({ content: z.string().trim().min(1).max(500) });

export const chatRequestSchema = z.object({
  conversationId: z.uuid().optional(),
  message: z.string().trim().min(1).max(6000),
});

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Dados inválidos";
}

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "_");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
