import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { PublicHero } from "@/components/site/public-page";
import { ButtonLink } from "@/components/ui/button";
import { PLANS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Planos",
  description: "Plano Essencial gratuito e planos Pro e Equipe em preparação. Compare limites e funcionalidades.",
  alternates: { canonical: "/planos" },
};

const ROWS: Array<[string, boolean | string, boolean | string, boolean | string]> = [
  ["TECH CENTER — inventário", true, true, true],
  ["SMART BUY — comparação e orçamentos", true, true, true],
  ["TECH FIX — diagnóstico guiado", true, true, true],
  ["PROTECT — documentos e garantias", true, true, true],
  ["Tecnário AI — solicitações por mês", String(PLANS.free.aiRequestsPerMonth), PLANS.pro.aiRequestsPerMonth.toLocaleString("pt-BR"), PLANS.business.aiRequestsPerMonth.toLocaleString("pt-BR")],
  ["Equipamentos", String(PLANS.free.devices), String(PLANS.pro.devices), PLANS.business.devices.toLocaleString("pt-BR")],
  ["Armazenamento de documentos", "200 MB", "5 GB", "25 GB"],
  ["Exportação de dados", true, true, true],
  ["Vários usuários na mesma conta", false, false, true],
];

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="mx-auto size-4 text-emerald" aria-label="Incluído" />;
  if (v === false) return <Minus className="mx-auto size-4 text-fg-faint" aria-label="Não incluído" />;
  return <span className="font-mono text-sm">{v}</span>;
}

export default function PlanosPage() {
  return (
    <>
      <PublicHero
        label="Planos"
        title="Use o Tecnário sem custo. Planos pagos chegam depois."
        intro="O plano Essencial é gratuito e inclui todos os módulos. Pro e Equipe ainda não estão à venda; os limites abaixo são os previstos e podem mudar antes do lançamento."
      />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="overflow-x-auto rounded-md border border-line">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">Comparação de planos</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th scope="col" className="px-5 py-4 font-normal text-fg-subtle">Recurso</th>
                <th scope="col" className="w-40 px-5 py-4 text-center"><span className="block font-semibold">Essencial</span><span className="font-mono text-xs text-emerald">Gratuito</span></th>
                <th scope="col" className="w-40 px-5 py-4 text-center"><span className="block font-semibold">Pro</span><span className="font-mono text-xs text-fg-faint">Em breve</span></th>
                <th scope="col" className="w-40 px-5 py-4 text-center"><span className="block font-semibold">Equipe</span><span className="font-mono text-xs text-fg-faint">Em breve</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ROWS.map(([label, a, b, c]) => (
                <tr key={label}>
                  <th scope="row" className="px-5 py-3.5 text-left font-normal text-fg-muted">{label}</th>
                  <td className="px-5 py-3.5 text-center"><Cell v={a} /></td>
                  <td className="px-5 py-3.5 text-center"><Cell v={b} /></td>
                  <td className="px-5 py-3.5 text-center"><Cell v={c} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ButtonLink href="/cadastro" variant="primary">Criar conta gratuita</ButtonLink>
          <ButtonLink href="/contato" variant="ghost">Avisar-me sobre os planos pagos</ButtonLink>
        </div>
      </div>
    </>
  );
}
