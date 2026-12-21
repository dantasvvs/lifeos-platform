import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import Link from "next/link";
import { Suspense } from "react";
import { SignupForm } from "../auth-forms";
import { GoogleSignIn } from "@/components/auth/google-sign-in";

export const metadata: Metadata = { title: "Criar conta", alternates: { canonical: "/cadastro" } };

export default function CadastroPage() {
  return (
    <>
      <AuthHeading title="Crie sua conta" lead="Plano Essencial, gratuito, com todos os módulos." />
      <Suspense fallback={null}>
        <GoogleSignIn note={<>Ao continuar, você aceita os <Link href="/termos" className="underline underline-offset-2 hover:text-fg">termos de uso</Link> e a <Link href="/privacidade" className="underline underline-offset-2 hover:text-fg">política de privacidade</Link>.</>} />
      </Suspense>
      <SignupForm />
      <p className="mt-8 border-t border-line pt-6 text-sm text-fg-subtle">Já tem conta? <Link href="/login" className="font-medium text-fg underline decoration-emerald/50 underline-offset-4 hover:decoration-emerald">Entrar</Link></p>
    </>
  );
}
