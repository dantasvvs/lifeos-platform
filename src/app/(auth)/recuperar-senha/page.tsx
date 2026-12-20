import type { Metadata } from "next";
import Link from "next/link";
import { ResetRequestForm } from "../auth-forms";

export const metadata: Metadata = { title: "Recuperar senha", alternates: { canonical: "/recuperar-senha" } };

export default function RecuperarPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Recuperar senha</h1>
      <p className="mb-8 mt-1.5 text-sm text-fg-muted">Informe o e-mail da conta. Enviaremos um link para criar uma nova senha.</p>
      <ResetRequestForm />
      <p className="mt-8 text-sm text-fg-subtle"><Link href="/login" className="text-fg underline underline-offset-4">Voltar para o login</Link></p>
    </>
  );
}
