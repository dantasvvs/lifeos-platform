import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "../auth-forms";

export const metadata: Metadata = { title: "Entrar", alternates: { canonical: "/login" } };

async function Form({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const notice = sp.erro === "link" ? undefined : sp.confirmado ? "E-mail confirmado. Entre com sua senha." : undefined;
  return (
    <>
      {sp.erro === "link" && <p role="alert" className="mb-4 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">O link é inválido ou expirou. Tente novamente.</p>}
      <LoginForm next={next} notice={notice} />
    </>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Entrar no LIFEOS</h1>
      <p className="mb-8 mt-1.5 text-sm text-fg-muted">Bem-vindo de volta.</p>
      <Suspense fallback={null}><Form searchParams={props.searchParams} /></Suspense>
      <p className="mt-8 text-sm text-fg-subtle">Ainda não tem conta? <Link href="/cadastro" className="text-fg underline underline-offset-4">Criar conta</Link></p>
    </>
  );
}
