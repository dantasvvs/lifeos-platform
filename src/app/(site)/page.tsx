import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ProductPreview } from "@/components/site/product-preview";
import { PLANS } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "LIFEOS — Gestão tecnológica pessoal e profissional" },
  alternates: { canonical: "/" },
};

const MODULES = [
  { code: "01", name: "TECH CENTER", title: "Inventário de equipamentos", body: "Computadores, celulares, monitores e cada componente instalado, com especificações, valor pago, estado, garantia, documentos e histórico de manutenção.", href: "/funcionalidades#tech-center" },
  { code: "02", name: "SMART BUY", title: "Compras com critério", body: "Compare produtos lado a lado, confira se cabem no orçamento e se são compatíveis com o que você já tem. Os preços vêm de você, com a origem sempre indicada.", href: "/funcionalidades#smart-buy" },
  { code: "03", name: "TECH FIX", title: "Diagnóstico guiado", body: "Descreva o problema e siga uma etapa por vez. Cada resultado atualiza as hipóteses. O histórico fica salvo para você continuar depois.", href: "/funcionalidades#tech-fix" },
  { code: "04", name: "PROTECT", title: "Garantias e documentos", body: "Notas fiscais, comprovantes e manuais vinculados a cada equipamento, com vencimentos acompanhados e alertas antes de a garantia acabar.", href: "/funcionalidades#protect" },
];

const FAQ = [
  ["Preciso entender de tecnologia para usar?", "Não. O cadastro pede o básico — nome, categoria e, se você souber, marca e modelo. Especificações e documentos podem ser acrescentados depois, inclusive com ajuda da IA para ler uma nota fiscal."],
  ["A IA inventa preços ou especificações?", "Não deve, e foi instruída a não fazer isso. Ela trabalha com o que está cadastrado na sua conta e diz quando não sabe algo. Preços no SMART BUY são os que você informou, sempre com a origem marcada."],
  ["Quem consegue ver meus documentos?", "Só você. Os arquivos ficam em armazenamento privado e cada consulta ao banco passa por regras de acesso por usuário. Você também escolhe quais áreas a IA pode consultar."],
  ["A IA altera meus dados sozinha?", "Não. Quando ela sugere mudar um equipamento ou criar um alerta, a ação fica pendente até você confirmar."],
  ["Posso exportar ou apagar meus dados?", "Sim. Em Configurações › Privacidade você baixa tudo em JSON ou remove os dados da conta."],
];

export default function HomePage() {
  const plans = Object.entries(PLANS);
  return (
    <>
      {/* Hero */}
      <section className="relative border-b border-line">
        <div className="rule-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1fr_1.08fr] lg:pt-24">
          <div>
            <p className="label mb-5">Personal Technology Management</p>
            <h1 className="max-w-xl text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] sm:text-[44px]">
              Seus equipamentos, compras e garantias em um único lugar.
            </h1>
            <p className="mt-5 max-w-lg text-[16.5px] leading-relaxed text-fg-muted">
              Você não precisa entender de tecnologia para administrar sua tecnologia. O LIFEOS registra o que você tem, acompanha prazos e responde dúvidas com base nos seus próprios dados.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/cadastro" variant="primary" size="lg">Criar conta gratuita <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href="/funcionalidades" size="lg">Ver como funciona</ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-fg-subtle">
              {["Sem cartão de crédito", "Dados isolados por usuário", "Exportação a qualquer momento"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="size-3.5 text-emerald" />{t}</li>
              ))}
            </ul>
          </div>
          <ProductPreview />
        </div>
      </section>

      {/* Modules */}
      <section className="mx-auto max-w-6xl px-5 py-20" aria-labelledby="modulos">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="label mb-3">Módulos</p>
            <h2 id="modulos" className="max-w-lg text-2xl font-semibold tracking-tight">Quatro ferramentas que normalmente estão espalhadas em planilhas, e-mails e gavetas.</h2>
          </div>
          <Link href="/funcionalidades" className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">Todas as funcionalidades <ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="grid border-l border-t border-line md:grid-cols-2">
          {MODULES.map((m) => (
            <Link key={m.code} href={m.href} className="group border-b border-r border-line p-7 transition-colors hover:bg-ink-900">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-mono text-xs text-fg-faint">{m.code}</span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-emerald">{m.name}</span>
              </div>
              <h3 className="text-[17px] font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{m.body}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-[13px] text-fg-subtle group-hover:text-fg">Detalhes <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-ink-900/50" aria-labelledby="como">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="label mb-3">Como funciona</p>
          <h2 id="como" className="mb-12 text-2xl font-semibold tracking-tight">Comece pelo que você já tem.</h2>
          <ol className="grid gap-10 md:grid-cols-3">
            {[
              ["Cadastre", "Adicione seus equipamentos. Um computador pode ter processador, placa de vídeo, memória e armazenamento registrados como componentes."],
              ["Anexe", "Envie notas fiscais e certificados. As datas de garantia passam a ser acompanhadas e você recebe alertas antes do vencimento."],
              ["Pergunte", "Use o assistente para planejar upgrades, comparar compras ou resolver um problema. Ele consulta o que você cadastrou antes de responder."],
            ].map(([t, b], i) => (
              <li key={t} className="border-t border-ink-700 pt-5">
                <span className="font-mono text-xs text-emerald">Etapa {i + 1}</span>
                <h3 className="mt-2 text-[17px] font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* AI */}
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-2" aria-labelledby="ia">
        <div>
          <p className="label mb-3">LIFEOS AI</p>
          <h2 id="ia" className="text-2xl font-semibold tracking-tight">Um assistente que olha para os seus dados antes de responder.</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-fg-muted">
            Pergunte qual placa de vídeo comprar e ele verifica o computador cadastrado, os componentes instalados e o orçamento que você definiu. Se faltar uma informação — a potência da fonte, por exemplo — ele pergunta em vez de adivinhar.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-fg-muted">
            {[
              "Consulta equipamentos, garantias, documentos, compras e diagnósticos — apenas os que você autorizar.",
              "Mostra quais consultas fez em cada resposta.",
              "Alterações sugeridas ficam pendentes até você confirmar.",
              "Memórias são opcionais, visíveis e removíveis.",
            ].map((t) => (
              <li key={t} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-emerald" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-ink-700 bg-ink-900" role="img" aria-label="Exemplo de conversa com o LIFEOS AI">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="text-[13px] font-medium">Upgrade de placa de vídeo</span>
            <span className="label text-[9.5px]">exemplo</span>
          </div>
          <div className="space-y-4 p-4 text-[13px] leading-relaxed">
            <div className="ml-auto max-w-[85%] rounded-md bg-ink-800 px-3 py-2 text-fg">Quero trocar minha placa de vídeo. Tenho até R$ 2.500. O que você recomenda?</div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5 font-mono text-[10.5px] text-fg-subtle">
                <span className="rounded-xs border border-ink-700 px-1.5 py-0.5">get_user_devices</span>
                <span className="rounded-xs border border-ink-700 px-1.5 py-0.5">get_device_details</span>
              </div>
              <div className="text-fg-muted">
                Seu desktop tem um <strong className="text-fg">Ryzen 5 5600</strong> e placa-mãe B550, então uma placa PCIe 4.0 aproveita todo o barramento. Há dois pontos antes de escolher:
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  <li>A fonte não está cadastrada. Qual é a potência e o modelo?</li>
                  <li>Você joga em qual resolução? O monitor cadastrado é 1440p a 165 Hz.</li>
                </ol>
                <p className="mt-2">Não tenho preços atualizados de lojas; quando você cadastrar as opções no SMART BUY, comparo os valores que você informar.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="border-y border-line bg-ink-900/50" aria-labelledby="seg">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="label mb-3">Segurança e privacidade</p>
            <h2 id="seg" className="text-2xl font-semibold tracking-tight">Seus dados pertencem a você.</h2>
            <Link href="/seguranca" className="mt-5 inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">Como protegemos sua conta <ArrowRight className="size-3.5" /></Link>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2">
            {[
              ["Isolamento por usuário", "Regras de acesso no próprio banco de dados (Row Level Security) impedem que uma conta leia dados de outra."],
              ["Arquivos privados", "Documentos ficam em armazenamento privado e só abrem por links temporários."],
              ["IA com permissões", "Você define o que o assistente pode consultar. Ele não tem acesso livre ao banco."],
              ["Controle total", "Exporte tudo em JSON ou apague seus dados nas configurações."],
            ].map(([t, b]) => (
              <div key={t} className="bg-ink-950 p-5">
                <dt className="text-[14.5px] font-medium">{t}</dt>
                <dd className="mt-1.5 text-[13px] leading-relaxed text-fg-subtle">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Plans */}
      <section className="mx-auto max-w-6xl px-5 py-20" aria-labelledby="planos-h">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="label mb-3">Planos</p>
            <h2 id="planos-h" className="text-2xl font-semibold tracking-tight">Comece no plano Essencial, sem custo.</h2>
          </div>
          <Link href="/planos" className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">Comparar planos <ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {plans.map(([id, p]) => (
            <div key={id} className="bg-ink-950 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{p.name}</h3>
                {id === "free" ? <span className="font-mono text-xs text-emerald">Disponível</span> : <span className="font-mono text-xs text-fg-faint">Em breve</span>}
              </div>
              <ul className="mt-4 space-y-1.5 text-[13px] text-fg-muted">
                <li>{p.aiRequestsPerMonth.toLocaleString("pt-BR")} solicitações de IA por mês</li>
                <li>Até {p.devices.toLocaleString("pt-BR")} equipamentos</li>
                <li>{p.storageMb >= 1000 ? `${p.storageMb / 1000} GB` : `${p.storageMb} MB`} para documentos</li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line" aria-labelledby="faq">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="label mb-3">Perguntas frequentes</p>
            <h2 id="faq" className="text-2xl font-semibold tracking-tight">Antes de começar</h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="font-mono text-fg-subtle transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-line bg-ink-900/50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Organize o primeiro equipamento em dois minutos.</h2>
            <p className="mt-1.5 text-sm text-fg-muted">Crie a conta, cadastre um dispositivo e veja o painel tomar forma.</p>
          </div>
          <ButtonLink href="/cadastro" variant="primary" size="lg">Criar conta <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </section>
    </>
  );
}
