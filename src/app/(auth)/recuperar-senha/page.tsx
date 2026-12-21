import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import Link from "next/link";
import { ResetRequestForm } from "../auth-forms";

export const metadata: Metadata = { title: "Recuperar senha", alternates: { canonical: "/recuperar-senha" } };

export default function RecuperarPage() {
  return (
    <>
      <AuthHeading title="Recuperar senha" lead="Informe o e-mail da conta. Enviaremos um link para criar uma nova senha." />
      <ResetRequestForm />
      <p className="mt-8 border-t border-line pt-6 text-sm text-fg-subtle"><Link href="/login" className="font-medium text-fg underline decoration-emerald/50 underline-offset-4 hover:decoration-emerald">Voltar para o login</Link></p>
    </>
  );
}
