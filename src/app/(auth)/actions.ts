"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { credentialsSchema, signupSchema, fieldErrors } from "@/lib/validation";
import { getOrigin, safeNext } from "@/lib/origin";

export type AuthState = { error?: string; success?: string; fields?: Record<string, string>; values?: Record<string, string> } | null;

function translate(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Já existe uma conta com este e-mail.";
  if (m.includes("rate limit") || m.includes("security purposes")) return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
  if (m.includes("weak") || m.includes("pwned")) return "Escolha uma senha mais forte.";
  if (m.includes("is invalid") || m.includes("email_address_invalid")) return "Este endereço de e-mail não foi aceito. Verifique se está correto.";
  if (m.includes("not authorized") || m.includes("sending confirmation")) return "Não foi possível enviar o e-mail de confirmação agora. Tente novamente mais tarde.";
  return "Não foi possível concluir. Tente novamente.";
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentialsSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const values = { email: String(formData.get("email") ?? "") };
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: translate(error.message), values };
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse({
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password"),
    accept: formData.get("accept") ?? undefined,
  });
  const values = { email: String(formData.get("email") ?? ""), full_name: String(formData.get("full_name") ?? "") };
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };
  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });
  if (error) {
    console.error("[signup]", error.code, error.message);
    return { error: translate(`${error.code ?? ""} ${error.message}`), values };
  }
  if (data.session) redirect("/dashboard");
  return { success: `Enviamos um link de confirmação para ${parsed.data.email}. Abra o e-mail para ativar a conta.` };
}

export async function requestReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z.object({ email: z.email("Informe um e-mail válido").trim().toLowerCase() }).safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const origin = await getOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/redefinir-senha`,
  });
  if (error && error.message.toLowerCase().includes("rate")) return { error: translate(error.message) };
  // Same answer whether or not the e-mail exists, to avoid account enumeration.
  return { success: "Se houver uma conta com este e-mail, você receberá um link para criar uma nova senha." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z.object({
    password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres").max(72),
    confirm: z.string(),
  }).refine((v) => v.password === v.confirm, { message: "As senhas não coincidem", path: ["confirm"] })
    .safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "O link expirou. Solicite uma nova recuperação de senha." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: translate(error.message) };
  redirect("/dashboard?senha=atualizada");
}
