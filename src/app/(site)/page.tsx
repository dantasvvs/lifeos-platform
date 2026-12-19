import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Boxes, Check, ShieldCheck, ShoppingBag, Wrench } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ProductPreview } from "@/components/site/product-preview";
import { IsolationVisual, ProtectVisual, SmartBuyVisual, TechCenterVisual, TechFixVisual } from "@/components/site/home-visuals";
import { PLANS } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "LIFEOS — Gestão tecnológica pessoal e profissional" },
  alternates: { canonical: "/" },
};

const MODULES = [
  { icon: Boxes, Visual: TechCenterVisual, span: "lg:col-span-4", code: "01", name: "TECH CENTER", title: "Inventário de equipamentos", body: "Computadores, celulares, monitores e cada componente instalado, com especificações, valor pago, estado, garantia, documentos e histórico de manutenção.", href: "/funcionalidades#tech-center" },
  { icon: ShoppingBag, Visual: SmartBuyVisual, span: "lg:col-span-2", code: "02", name: "SMART BUY", title: "Compras com critério", body: "Compare produtos lado a lado, confira se cabem no orçamento e se são compatíveis com o que você já tem. Os preços vêm de você, com a origem sempre indicada.", href: "/funcionalidades#smart-buy" },
  { icon: Wrench, Visual: TechFixVisual, span: "lg:col-span-2", code: "03", name: "TECH FIX", title: "Diagnóstico guiado", body: "Descreva o problema e siga uma etapa por vez. Cada resultado atualiza as hipóteses. O histórico fica salvo para você continuar depois.", href: "/funcionalidades#tech-fix" },
  { icon: ShieldCheck, Visual: ProtectVisual, span: "lg:col-span-4", code: "04", name: "PROTECT", title: "Garantias e documentos", body: "Notas fiscais, comprovantes e manuais vinculados a cada equipamento, com vencimentos acompanhados e alertas antes de a garantia acabar.", href: "/funcionalidades#protect" },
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
            <p className="label mb-5 inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-emerald" aria-hidden />Gestão tecnológica pessoal</p>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[3.25rem]">
              Seus equipamentos, compras e garantias em um único lugar.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-fg-muted">
              Você não precisa entender de tecnologia para administrar sua tecnologia. O LIFEOS registra o que você tem, acompanha prazos e responde dúvidas com base nos seus próprios dados.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/cadastro" variant="primary" size="lg">Criar conta gratuita <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href="/funcionalidades" size="lg">Ver como funciona</ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-subtle">
              {["Sem cartão de crédito", "Dados isolados por usuário", "Exportação a qualquer momento"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="size-3.5 text-emerald" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute -inset-x-8 -inset-y-10 rounded-[2rem] bg-[radial-gradient(60%_55%_at_60%_40%,var(--color-emerald-soft),transparent_70%)]" aria-hidden />
            <div className="relative rounded-xl border border-ink-700/80 bg-ink-900/60 p-1.5 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] ring-1 ring-inset ring-white/[0.03]">
              <ProductPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="mx-auto max-w-6xl px-5 py-24" aria-labelledby="modulos">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="label mb-3">Módulos</p>
            <h2 id="modulos" className="max-w-3xl text-3xl font-semibold tracking-tight md:text-4xl">Quatro ferramentas que normalmente estão espalhadas em planilhas, e-mails e gavetas.</h2>
          </div>
          <Link href="/funcionalidades" className="inline-flex shrink-0 items-center gap-1 text-sm text-fg-muted hover:text-fg">Todas as funcionalidades <ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-6">
          {MODULES.map(({ icon: Icon, Visual, span, ...m }) => (
            <Link key={m.code} href={m.href} className={`group flex flex-col rounded-lg border border-line bg-ink-900/40 p-6 transition-colors hover:border-ink-700 hover:bg-ink-900 sm:p-7 ${span}`}>
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-md border border-emerald-line bg-emerald-soft"><Icon className="size-4 text-emerald" /></span>
                <span className="font-mono text-xs tracking-[0.14em] text-emerald">{m.name}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{m.title}</h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg-muted">{m.body}</p>
              <div className="mt-auto">
                <Visual />
                <span className="mt-5 inline-flex items-center gap-1 text-sm text-fg-subtle group-hover:text-fg">Ver detalhes do módulo <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-ink-900/50" aria-labelledby="como">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="label mb-3">Como funciona</p>
              <h2 id="como" className="text-3xl font-semibold tracking-tight md:text-4xl">Comece pelo que você já tem.</h2>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-fg-muted">Três passos, na ordem em que as coisas acontecem na vida real: você compra, guarda a nota e, um dia, precisa de ajuda.</p>
            </div>
            <ol className="relative space-y-10 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-ink-700">
              {[
                ["Cadastre", "Adicione seus equipamentos. Um computador pode ter processador, placa de vídeo, memória e armazenamento registrados como componentes."],
                ["Anexe", "Envie notas fiscais e certificados. As datas de garantia passam a ser acompanhadas e você recebe alertas antes do vencimento."],
                ["Pergunte", "Use o assistente para planejar upgrades, comparar compras ou resolver um problema. Ele consulta o que você cadastrou antes de responder."],
              ].map(([t, b], i) => (
                <li key={t} className="relative grid grid-cols-[32px_1fr] gap-5">
                  <span className="relative grid size-8 place-items-center rounded-full border border-emerald-line bg-ink-950 font-mono text-sm text-emerald">{i + 1}</span>
                  <div className="pt-0.5">
                    <h3 className="text-lg font-semibold">{t}</h3>
                    <p className="mt-1.5 max-w-xl text-base leading-relaxed text-fg-muted">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* AI */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-2" aria-labelledby="ia">
        <div>
          <p className="label mb-3">LIFEOS AI</p>
          <h2 id="ia" className="text-3xl font-semibold tracking-tight md:text-4xl">Um assistente que olha para os seus dados antes de responder.</h2>
          <p className="mt-4 text-base leading-relaxed text-fg-muted">
            Pergunte qual placa de vídeo comprar e ele verifica o computador cadastrado, os componentes instalados e o orçamento que você definiu. Se faltar uma informação — a potência da fonte, por exemplo — ele pergunta em vez de adivinhar.
          </p>
          <ul className="mt-6 space-y-3 text-[15px] text-fg-muted">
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
        <div className="rounded-xl border border-ink-700 bg-ink-900 shadow-[0_30px_90px_-40px_rgba(0,0,0,0.9)]" role="img" aria-label="Exemplo de conversa com o LIFEOS AI">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="text-sm font-medium">Upgrade de placa de vídeo</span>
            <span className="label text-2xs">exemplo</span>
          </div>
          <div className="space-y-4 p-4 text-sm leading-relaxed">
            <div className="ml-auto max-w-[85%] rounded-md bg-ink-800 px-3 py-2 text-fg">Quero trocar minha placa de vídeo. Tenho até R$ 2.500. O que você recomenda?</div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5 font-mono text-xs text-fg-subtle">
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
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-2">
          <div>
            <p className="label mb-3">Segurança e privacidade</p>
            <h2 id="seg" className="text-3xl font-semibold tracking-tight md:text-4xl">Seus dados pertencem a você.</h2>
            <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {[
                ["Isolamento por usuário", "Regras de acesso no próprio banco de dados (Row Level Security) impedem que uma conta leia dados de outra."],
                ["Arquivos privados", "Documentos ficam em armazenamento privado e só abrem por links temporários."],
                ["IA com permissões", "Você define o que o assistente pode consultar. Ele não tem acesso livre ao banco."],
                ["Controle total", "Exporte tudo em JSON ou apague seus dados nas configurações."],
              ].map(([t, b]) => (
                <div key={t} className="border-l-2 border-emerald-line pl-4">
                  <dt className="text-[15px] font-medium">{t}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{b}</dd>
                </div>
              ))}
            </dl>
            <Link href="/seguranca" className="mt-8 inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">Como protegemos sua conta <ArrowRight className="size-3.5" /></Link>
          </div>
          <IsolationVisual />
        </div>
      </section>

      {/* Plans */}
      <section className="mx-auto max-w-6xl px-5 py-24" aria-labelledby="planos-h">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="label mb-3">Planos</p>
            <h2 id="planos-h" className="text-3xl font-semibold tracking-tight md:text-4xl">Comece no plano Essencial, sem custo.</h2>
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
              <ul className="mt-4 space-y-1.5 text-sm text-fg-muted">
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
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="label mb-3">Perguntas frequentes</p>
            <h2 id="faq" className="text-3xl font-semibold tracking-tight md:text-4xl">Antes de começar</h2>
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
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-20 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Organize o primeiro equipamento em dois minutos.</h2>
            <p className="mt-2 text-base text-fg-muted">Crie a conta, cadastre um dispositivo e veja o painel tomar forma.</p>
          </div>
          <ButtonLink href="/cadastro" variant="primary" size="lg">Criar conta <ArrowRight className="size-4" /></ButtonLink>
        </div>
      </section>
    </>
  );
}
