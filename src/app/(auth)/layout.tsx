import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div className="rule-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(circle_at_30%_40%,black,transparent_70%)]" aria-hidden />
        <Link href="/" className="relative" aria-label="Voltar para a página inicial"><Logo /></Link>
        <div className="relative max-w-md">
          <p className="label mb-4">LIFEOS</p>
          <p className="text-[26px] font-semibold leading-snug tracking-tight">Você não precisa entender de tecnologia para administrar sua tecnologia.</p>
          <ul className="mt-8 space-y-2 font-mono text-[12px] text-fg-subtle">
            <li>· inventário de equipamentos e componentes</li>
            <li>· garantias com alerta de vencimento</li>
            <li>· diagnóstico guiado e histórico</li>
            <li>· assistente que consulta seus dados</li>
          </ul>
        </div>
        <p className="relative text-xs text-fg-faint">Technology. Organized. Intelligent.</p>
      </aside>
      <main id="conteudo" className="flex flex-col px-6 py-10 sm:px-12">
        <Link href="/" className="mb-12 lg:hidden" aria-label="Voltar para a página inicial"><Logo /></Link>
        <div className="mx-auto my-auto w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
