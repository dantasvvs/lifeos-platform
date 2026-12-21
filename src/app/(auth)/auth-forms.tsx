"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, signup, requestReset, resendConfirmation, updatePassword, type AuthState } from "./actions";
import { Checkbox, Field, FormMessage, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { PasswordInput } from "@/components/auth/password-input";
import { useAuthLumi } from "@/components/auth/auth-cue";

/** Taller fields than the app's forms: these pages have one job. */
const field = "h-11 px-3.5 text-[15px]";
const formClass = "grid gap-5 motion-safe:animate-[rise-in_0.7s_cubic-bezier(.16,1,.3,1)_0.35s_backwards]";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, null);
  const lumi = useAuthLumi(state, pending);
  return (
    <>
    <form action={action} className={formClass} noValidate {...lumi}>
      {notice && <FormMessage state={{ success: notice }} />}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="E-mail" htmlFor="email" error={state?.fields?.email}>
        <div data-lumi-cue="email"><Input id="email" name="email" type="email" autoComplete="email" required className={field} aria-invalid={!!state?.fields?.email} aria-describedby={state?.fields?.email ? "email-error" : undefined} defaultValue={state?.values?.email} /></div>
      </Field>
      <div className="grid gap-2">
        <Field label="Senha" htmlFor="password" error={state?.fields?.password}>
          <PasswordInput id="password" name="password" autoComplete="current-password" required className={field} aria-invalid={!!state?.fields?.password} aria-describedby={state?.fields?.password ? "password-error" : undefined} />
        </Field>
        <Link href="/recuperar-senha" className="w-fit justify-self-end rounded-sm text-sm text-fg-subtle underline-offset-4 hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/60">Esqueci minha senha</Link>
      </div>
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Entrando…" className="mt-1 h-12 w-full rounded-full text-[15px]">Entrar</SubmitButton>
    </form>
    {state?.unconfirmed && <div className="mt-4"><ResendConfirmation email={state.unconfirmed} /></div>}
    </>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signup, null);
  const lumi = useAuthLumi(state, pending);
  if (state?.success) {
    return (
      <div className="grid gap-4">
        <FormMessage state={state} />
        <p className="text-sm leading-relaxed text-fg-subtle">Não recebeu? Confira a caixa de spam. Se ainda assim não chegar em alguns minutos, peça outro link.</p>
        {state.unconfirmed && <ResendConfirmation email={state.unconfirmed} />}
      </div>
    );
  }
  return (
    <form action={action} className={formClass} noValidate {...lumi}>
      <Field label="Nome" htmlFor="full_name" error={state?.fields?.full_name}>
        <div data-lumi-cue="name"><Input id="full_name" name="full_name" autoComplete="name" required className={field} aria-invalid={!!state?.fields?.full_name} aria-describedby={state?.fields?.full_name ? "full_name-error" : undefined} defaultValue={state?.values?.full_name} /></div>
      </Field>
      <Field label="E-mail" htmlFor="email" error={state?.fields?.email}>
        <div data-lumi-cue="email"><Input id="email" name="email" type="email" autoComplete="email" required className={field} aria-invalid={!!state?.fields?.email} aria-describedby={state?.fields?.email ? "email-error" : undefined} defaultValue={state?.values?.email} /></div>
      </Field>
      <Field label="Senha" htmlFor="password" hint="Mínimo de 8 caracteres." error={state?.fields?.password}>
        <PasswordInput id="password" name="password" autoComplete="new-password" required minLength={8} className={field} aria-invalid={!!state?.fields?.password} aria-describedby={state?.fields?.password ? "password-error" : undefined} />
      </Field>
      <div className="rounded-xl border border-line bg-ink-900/50 px-3.5 py-1.5">
        <Checkbox name="accept" label="Li e aceito os termos de uso e a política de privacidade" aria-invalid={!!state?.fields?.accept} />
        <p className="pb-1.5 pl-7 text-xs text-fg-subtle">
          <Link href="/termos" className="underline underline-offset-2 hover:text-fg">Termos</Link> · <Link href="/privacidade" className="underline underline-offset-2 hover:text-fg">Privacidade</Link>
        </p>
      </div>
      {state?.fields?.accept && <p className="-mt-3 pl-1 text-xs text-danger">{state.fields.accept}</p>}
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Criando conta…" className="mt-1 h-12 w-full rounded-full text-[15px]">Criar conta</SubmitButton>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestReset, null);
  const lumi = useAuthLumi(state, pending);
  return (
    <form action={action} className={formClass} noValidate {...lumi}>
      <Field label="E-mail da conta" htmlFor="email" error={state?.fields?.email}>
        <div data-lumi-cue="email"><Input id="email" name="email" type="email" autoComplete="email" required className={field} aria-invalid={!!state?.fields?.email} aria-describedby={state?.fields?.email ? "email-error" : undefined} /></div>
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Enviando…" className="mt-1 h-12 w-full rounded-full text-[15px]">Enviar link</SubmitButton>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, null);
  const lumi = useAuthLumi(state, pending);
  return (
    <form action={action} className={formClass} noValidate {...lumi}>
      <Field label="Nova senha" htmlFor="password" error={state?.fields?.password}>
        <PasswordInput id="password" name="password" autoComplete="new-password" required minLength={8} className={field} aria-invalid={!!state?.fields?.password} aria-describedby={state?.fields?.password ? "password-error" : undefined} />
      </Field>
      <Field label="Confirme a nova senha" htmlFor="confirm" error={state?.fields?.confirm}>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required className={field} aria-invalid={!!state?.fields?.confirm} aria-describedby={state?.fields?.confirm ? "confirm-error" : undefined} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton size="lg" pendingLabel="Salvando…" className="mt-1 h-12 w-full rounded-full text-[15px]">Salvar nova senha</SubmitButton>
    </form>
  );
}

/** Asks for the confirmation e-mail again. Rendered outside other forms. */
function ResendConfirmation({ email }: { email: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(resendConfirmation, null);
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <input type="hidden" name="email" value={email} />
      <button type="submit" disabled={pending} className="font-medium text-emerald underline-offset-4 hover:underline disabled:opacity-60">
        {pending ? "Enviando…" : "Reenviar e-mail de confirmação"}
      </button>
      {state?.error && <span role="alert" className="text-danger">{state.error}</span>}
    </form>
  );
}
