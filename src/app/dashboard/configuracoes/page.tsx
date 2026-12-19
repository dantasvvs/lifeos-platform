import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Configurações" };

const ITEMS = [
  ["/dashboard/configuracoes/perfil", "Perfil", "Nome, ocupação, senha e antecedência dos alertas."],
  ["/dashboard/configuracoes/ia", "Inteligência artificial", "O que a IA pode consultar, memórias e consumo."],
  ["/dashboard/configuracoes/privacidade", "Privacidade e dados", "Exportar ou apagar seus dados."],
] as const;

export default function ConfigPage() {
  return (
    <>
      <PageHeader title="Configurações" crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Configurações" }]} />
      <ul className="max-w-2xl divide-y divide-line rounded-md border border-line">
        {ITEMS.map(([href, t, d]) => (
          <li key={href}><Link href={href} className="flex items-center gap-4 px-5 py-4 hover:bg-ink-900"><div className="flex-1"><p className="text-sm font-medium">{t}</p><p className="text-[13px] text-fg-subtle">{d}</p></div><ArrowRight className="size-4 text-fg-subtle" /></Link></li>
        ))}
      </ul>
    </>
  );
}
