import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PublicHero } from "@/components/site/public-page";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/misc";

export const metadata: Metadata = {
  title: "Funcionalidades",
  description: "TECH CENTER, SMART BUY, TECH FIX, PROTECT e LIFEOS AI: o que cada módulo faz hoje e o que está planejado.",
  alternates: { canonical: "/funcionalidades" },
};

const MODULES = [
  {
    id: "tech-center", name: "TECH CENTER", title: "Inventário tecnológico",
    items: ["Computadores, notebooks, smartphones, tablets, monitores, periféricos e outros eletrônicos", "Componentes (processador, placa de vídeo, RAM, SSD, HD, placa-mãe, fonte) vinculados ao equipamento onde estão instalados", "Marca, modelo, especificações, data e valor de compra, estado e foto", "Garantias, documentos e histórico de manutenção por equipamento"],
  },
  {
    id: "smart-buy", name: "SMART BUY", title: "Análise de compras",
    items: ["Cadastro de produtos em análise e lista de desejos", "Comparação lado a lado de 2 a 4 produtos, com destaque para diferenças", "Orçamentos e verificação de quais opções cabem neles", "Equipamento-alvo para avaliar compatibilidade com o que você já tem", "Análise por IA a partir dos dados cadastrados", "Origem do preço sempre indicada — hoje, informada por você"],
  },
  {
    id: "tech-fix", name: "TECH FIX", title: "Diagnóstico técnico guiado",
    items: ["Categorias: computadores, Windows, smartphones, internet, Wi-Fi, periféricos, aplicativos, jogos e softwares", "Uma etapa de cada vez: perguntas, testes e resultado", "Hipóteses atualizadas a cada resposta", "Roteiro básico de verificação disponível mesmo sem IA", "Histórico salvo para continuar depois"],
  },
  {
    id: "protect", name: "PROTECT", title: "Documentos e garantias",
    items: ["Upload de notas fiscais, comprovantes, manuais e certificados (PDF, imagem ou texto, até 10 MB)", "Datas de aquisição e vencimento, com alertas configuráveis", "Pesquisa e organização por equipamento", "Leitura de documentos por IA, com confirmação antes de salvar"],
  },
  {
    id: "ai", name: "LIFEOS AI", title: "Assistente central",
    items: ["Chat com histórico de conversas", "Consulta a equipamentos, garantias, documentos, compras e diagnósticos — conforme sua autorização", "Exibe as consultas feitas em cada resposta", "Ações que alteram dados ficam pendentes até sua confirmação", "Memórias opcionais e controle de consumo por plano"],
  },
];

const PLANNED = [
  ["DIGITAL HUB", "Assinaturas, contas e serviços digitais com datas de renovação."],
  ["MONITOR", "Saúde dos equipamentos: armazenamento, bateria e atualizações."],
  ["TECH CYCLE", "Planejamento de troca, revenda e descarte responsável."],
  ["INSIGHTS", "Relatórios de gastos e ciclo de vida do patrimônio tecnológico."],
];

export default function FuncionalidadesPage() {
  return (
    <>
      <PublicHero
        label="Funcionalidades"
        title="O que o LIFEOS faz hoje."
        intro="Os módulos abaixo estão disponíveis na conta gratuita. No fim da página, o que está planejado — sem promessas de data."
      />
      <div className="mx-auto max-w-6xl px-5 py-6">
        {MODULES.map((m, i) => (
          <section key={m.id} id={m.id} className="grid scroll-mt-20 gap-6 border-b border-line py-12 md:grid-cols-[220px_1fr]">
            <div>
              <span className="font-mono text-xs text-fg-faint">0{i + 1}</span>
              <p className="mt-2 font-mono text-[12px] tracking-[0.14em] text-emerald">{m.name}</p>
              <h2 className="mt-1 text-lg font-semibold">{m.title}</h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {m.items.map((t) => (
                <li key={t} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted"><Check className="mt-0.5 size-4 shrink-0 text-emerald" />{t}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="py-14" aria-labelledby="planejado">
          <div className="mb-6 flex items-center gap-3">
            <h2 id="planejado" className="text-lg font-semibold">Planejado</h2>
            <Badge>Em desenvolvimento</Badge>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-4">
            {PLANNED.map(([n, d]) => (
              <li key={n} className="bg-ink-950 p-5">
                <p className="font-mono text-[12px] tracking-[0.12em] text-fg-muted">{n}</p>
                <p className="mt-2 text-[13px] text-fg-subtle">{d}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10"><ButtonLink href="/cadastro" variant="primary">Começar gratuitamente</ButtonLink></div>
        </section>
      </div>
    </>
  );
}
