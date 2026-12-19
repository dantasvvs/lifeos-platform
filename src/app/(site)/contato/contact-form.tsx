"use client";
import { useActionState } from "react";
import { sendContact, type ContactState } from "./actions";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";

export function ContactForm() {
  const [state, action] = useActionState<ContactState, FormData>(sendContact, null);
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" htmlFor="name"><Input id="name" name="name" required autoComplete="name" /></Field>
        <Field label="E-mail" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" /></Field>
      </div>
      <Field label="Assunto" htmlFor="subject">
        <Select id="subject" name="subject" defaultValue="suporte">
          <option value="suporte">Suporte</option>
          <option value="comercial">Comercial</option>
          <option value="planos">Planos pagos</option>
          <option value="seguranca">Segurança</option>
          <option value="outro">Outro</option>
        </Select>
      </Field>
      <Field label="Mensagem" htmlFor="message"><Textarea id="message" name="message" required minLength={10} rows={6} /></Field>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <FormMessage state={state} />
      <div><SubmitButton pendingLabel="Enviando…">Enviar mensagem</SubmitButton></div>
    </form>
  );
}
