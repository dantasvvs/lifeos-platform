import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import Link from "next/link";
import { SignupForm } from "../auth-forms";

export const metadata: Metadata = { title: "Criar conta", alternates: { canonical: "/cadastro" } };

export default function CadastroPage() {
  return (
    <>
      <AuthHeading title="Crie sua conta" lead="Plano Essencial, gratuito, com todos os módulos." />
      <SignupForm />
      <p className="mt-8 border-t border-line pt-6 text-sm text-fg-subtle">Já tem conta? <Link href="/login" className="font-medium text-fg underline decoration-emerald/50 underline-offset-4 hover:decoration-emerald">Entrar</Link></p>
    </>
  );
}
