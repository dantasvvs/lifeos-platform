import type { Metadata } from "next";
import { NewPasswordForm } from "../auth-forms";

export const metadata: Metadata = { title: "Nova senha", robots: { index: false } };

export default function RedefinirPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Criar nova senha</h1>
      <p className="mb-8 mt-1.5 text-sm text-fg-muted">Escolha uma senha com pelo menos 8 caracteres.</p>
      <NewPasswordForm />
    </>
  );
}
