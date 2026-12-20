import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "../auth-forms";

export const metadata: Metadata = { title: "Criar conta", alternates: { canonical: "/cadastro" } };

export default function CadastroPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Criar conta</h1>
      <p className="mb-8 mt-1.5 text-sm text-fg-muted">Plano Essencial, gratuito, com todos os módulos.</p>
      <SignupForm />
      <p className="mt-8 text-sm text-fg-subtle">Já tem conta? <Link href="/login" className="text-fg underline underline-offset-4">Entrar</Link></p>
    </>
  );
}
