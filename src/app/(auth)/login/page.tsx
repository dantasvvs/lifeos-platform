import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "../auth-forms";
import { GoogleSignIn } from "@/components/auth/google-sign-in";

export const metadata: Metadata = { title: "Entrar", alternates: { canonical: "/login" } };

async function Form({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const notice = sp.erro === "link" ? undefined : sp.confirmado ? "E-mail confirmado. Entre com sua senha." : undefined;
  return (
    <>
      {sp.erro === "google" && <p role="alert" className="mb-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">Não foi possível entrar com o Google agora. Tente de novo ou use e-mail e senha.</p>}
      <GoogleSignIn next={next} />
      {sp.erro === "link" && <p role="alert" className="mb-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">O link é inválido ou expirou. Tente novamente.</p>}
      <LoginForm next={next} notice={notice} />
    </>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <>
      <AuthHeading title="Entre na sua conta" lead="Bem-vindo de volta. Seus equipamentos, notas e garantias continuam onde você deixou." />
      <Suspense fallback={null}><Form searchParams={props.searchParams} /></Suspense>
      <p className="mt-8 border-t border-line pt-6 text-sm text-fg-subtle">Ainda não tem conta? <Link href="/cadastro" className="font-medium text-fg underline decoration-emerald/50 underline-offset-4 hover:decoration-emerald">Criar conta</Link></p>
    </>
  );
}
