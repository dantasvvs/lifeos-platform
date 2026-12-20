import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthLumiCompact, AuthLumiStage } from "@/components/lumi/auth-lumi";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <aside className="app-rail relative hidden overflow-hidden border-r border-line lg:flex lg:flex-col lg:p-10">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(60%_50%_at_50%_100%,rgba(47,191,138,0.08),transparent)]" aria-hidden />
        <Link href="/" className="relative" aria-label="Voltar para a página inicial"><Logo /></Link>
        <AuthLumiStage />
        <p className="relative text-sm text-fg-subtle">Seus dados ficam só na sua conta.</p>
      </aside>
      <main id="conteudo" className="flex flex-col px-6 py-10 sm:px-12">
        <Link href="/" className="mb-10 lg:hidden" aria-label="Voltar para a página inicial"><Logo /></Link>
        <div className="mx-auto my-auto w-full max-w-sm">
          <AuthLumiCompact />
          {children}
        </div>
      </main>
    </div>
  );
}
