"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, signup, requestReset, updatePassword, type AuthState } from "./actions";
import { Checkbox, Field, FormMessage, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<AuthState, FormData>(login, null);
  return (
    <form action={action} className="grid gap-4" noValidate>
      {notice && <FormMessage state={{ success: notice }} />}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="E-mail" htmlFor="email" error={state?.fields?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!state?.fields?.email} defaultValue={state?.values?.email} />
      </Field>
      <Field label="Senha" htmlFor="password" error={state?.fields?.password}>
        <Input id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={!!state?.fields?.password} />
      </Field>
      <div className="-mt-1 text-right"><Link href="/recuperar-senha" className="text-xs text-fg-subtle hover:text-fg">Esqueci minha senha</Link></div>
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Entrando…">Entrar</SubmitButton>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useActionState<AuthState, FormData>(signup, null);
  if (state?.success) {
    return (
      <div className="grid gap-4">
        <FormMessage state={state} />
        <p className="text-sm text-fg-subtle">Não recebeu? Verifique a caixa de spam ou aguarde alguns minutos antes de tentar novamente.</p>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Field label="Nome" htmlFor="full_name" error={state?.fields?.full_name}>
        <Input id="full_name" name="full_name" autoComplete="name" required aria-invalid={!!state?.fields?.full_name} defaultValue={state?.values?.full_name} />
      </Field>
      <Field label="E-mail" htmlFor="email" error={state?.fields?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required aria-invalid={!!state?.fields?.email} defaultValue={state?.values?.email} />
      </Field>
      <Field label="Senha" htmlFor="password" hint="Mínimo de 8 caracteres." error={state?.fields?.password}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} aria-invalid={!!state?.fields?.password} />
      </Field>
      <div>
        <Checkbox name="accept" label="Li e aceito os termos de uso e a política de privacidade" />
        <p className="pl-7 text-xs text-fg-subtle">
          <Link href="/termos" className="underline underline-offset-2 hover:text-fg">Termos</Link> · <Link href="/privacidade" className="underline underline-offset-2 hover:text-fg">Privacidade</Link>
        </p>
        {state?.fields?.accept && <p className="mt-1 pl-7 text-xs text-danger">{state.fields.accept}</p>}
      </div>
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Criando conta…">Criar conta</SubmitButton>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action] = useActionState<AuthState, FormData>(requestReset, null);
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Field label="E-mail da conta" htmlFor="email" error={state?.fields?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Enviando…">Enviar link</SubmitButton>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState<AuthState, FormData>(updatePassword, null);
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Field label="Nova senha" htmlFor="password" error={state?.fields?.password}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </Field>
      <Field label="Confirme a nova senha" htmlFor="confirm" error={state?.fields?.confirm}>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg">Salvar nova senha</SubmitButton>
    </form>
  );
}
