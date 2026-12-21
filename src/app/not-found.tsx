import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="conteudo" className="flex min-h-dvh flex-col items-start justify-center gap-6 px-6 sm:items-center sm:text-center">
      <Link href="/" aria-label="Tecnário"><Logo /></Link>
      <div>
        <p className="font-mono text-xs text-fg-subtle">404</p>
        <h1 className="mt-2 text-xl font-semibold">Página não encontrada</h1>
        <p className="mt-1.5 text-sm text-fg-muted">O endereço pode ter mudado ou o item foi removido.</p>
      </div>
      <div className="flex gap-2"><ButtonLink href="/" variant="secondary">Página inicial</ButtonLink><ButtonLink href="/dashboard" variant="ghost">Painel</ButtonLink></div>
    </main>
  );
}
