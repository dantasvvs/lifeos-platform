"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(1, "Informe seu nome").max(120),
  email: z.email("E-mail inválido").trim(),
  subject: z.enum(["suporte", "comercial", "seguranca", "planos", "outro"]),
  message: z.string().trim().min(10, "Escreva pelo menos 10 caracteres").max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactState = { error?: string; success?: string } | null;

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const { website: _hp, ...row } = parsed.data;
  void _hp;
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(row);
  if (error) return { error: "Não foi possível enviar agora. Tente novamente em instantes." };
  return { success: "Mensagem recebida. Respondemos pelo e-mail informado." };
}
