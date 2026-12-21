import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { AuthLumiCompact, AuthLumiStage } from "@/components/lumi/auth-lumi";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden lg:block">
        <div className="sticky top-0 h-dvh p-3 xl:p-4">
          <AuthLumiStage />
        </div>
      </aside>
      <main id="conteudo" className="flex min-w-0 flex-col px-5 py-8 sm:px-10 lg:px-14 lg:py-12 xl:px-20">
        <Link href="/" className="mb-10 w-fit rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/60 lg:hidden" aria-label="Voltar para a página inicial"><Logo /></Link>
        <div className="mx-auto my-auto w-full max-w-[26rem]">
          <AuthLumiCompact />
          {children}
        </div>
      </main>
    </div>
  );
}
