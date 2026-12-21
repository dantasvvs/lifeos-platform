import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ProductPreview } from "@/components/site/product-preview";
import { IsolationVisual } from "@/components/site/home-visuals";
import { HomeStory } from "@/components/site/home-story";
import { Reveal, SplitText } from "@/components/motion/reveal";
import { PLANS } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "Tecnário — Gestão tecnológica pessoal e profissional" },
  alternates: { canonical: "/" },
};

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
      <HomeStory />

      {/* The product itself */}
      <section className="mx-auto max-w-[88rem] px-4 py-28 sm:px-6 lg:py-40" aria-labelledby="painel">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal as="p" className="mb-5 text-sm text-fg-muted">O painel</Reveal>
          <SplitText id="painel" text="Tudo isso numa tela só, sem planilha nem gaveta." className="font-display text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.04em]" />
        </div>
        <Reveal className="relative mx-auto mt-16 max-w-5xl">
          <div className="pointer-events-none absolute -inset-x-10 -inset-y-12 rounded-[3rem] bg-[radial-gradient(55%_50%_at_50%_45%,var(--color-emerald-soft),transparent_70%)]" aria-hidden />
          <div className="relative rounded-[1.4rem] border border-ink-700/80 bg-ink-900/60 p-2 shadow-[0_60px_160px_-50px_rgba(0,0,0,0.95)]">
            <ProductPreview />
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-ink-900/50" aria-labelledby="como">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="mb-4 text-sm text-fg-muted">Como funciona</p>
              <SplitText id="como" text="Comece pelo que você já tem." className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
              <p className="mt-4 max-w-sm text-base leading-relaxed text-fg-muted">Três passos, na ordem em que as coisas acontecem na vida real: você compra, guarda a nota e, um dia, precisa de ajuda.</p>
            </div>
            <ol className="relative space-y-10 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-ink-700">
              {[
                ["Cadastre", "Adicione seus equipamentos. Um computador pode ter processador, placa de vídeo, memória e armazenamento registrados como componentes."],
                ["Anexe", "Envie notas fiscais e certificados. As datas de garantia passam a ser acompanhadas e você recebe alertas antes do vencimento."],
                ["Pergunte", "Use o assistente para planejar upgrades, comparar compras ou resolver um problema. Ele consulta o que você cadastrou antes de responder."],
              ].map(([t, b], i) => (
                <li key={t} className="relative grid grid-cols-[32px_1fr] gap-5">
                  <span className="relative grid size-8 place-items-center rounded-full border border-emerald-line bg-ink-950 text-sm font-medium text-emerald">{i + 1}</span>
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
          <p className="mb-4 text-sm text-fg-muted">Tecnário AI</p>
          <SplitText id="ia" text="Um assistente que olha para os seus dados antes de responder." className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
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
        <div className="rounded-[1.4rem] border border-ink-700 bg-ink-900 shadow-[0_30px_90px_-40px_rgba(0,0,0,0.9)]" role="img" aria-label="Exemplo de conversa com o Tecnário AI">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="text-sm font-medium">Upgrade de placa de vídeo</span>
            <span className="text-xs text-fg-subtle">exemplo</span>
          </div>
          <div className="space-y-4 p-4 text-sm leading-relaxed">
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-ink-800 px-3.5 py-2.5 text-fg">Quero trocar minha placa de vídeo. Tenho até R$ 2.500. O que você recomenda?</div>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5 text-xs text-fg-subtle">
                <span className="rounded-full border border-ink-700 px-2 py-0.5">Consultou seus equipamentos</span>
                <span className="rounded-full border border-ink-700 px-2 py-0.5">Consultou o desktop</span>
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
            <p className="mb-4 text-sm text-fg-muted">Segurança e privacidade</p>
            <SplitText id="seg" text="Seus dados pertencem a você." className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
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
            <p className="mb-4 text-sm text-fg-muted">Planos</p>
            <SplitText id="planos-h" text="Comece no plano Essencial, sem custo." className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
          </div>
          <Link href="/planos" className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">Comparar planos <ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="grid gap-px overflow-hidden rounded-[1.4rem] border border-line bg-line md:grid-cols-3">
          {plans.map(([id, p]) => (
            <div key={id} className="bg-ink-950 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{p.name}</h3>
                {id === "free" ? <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-xs text-emerald">Disponível</span> : <span className="text-xs text-fg-faint">Em breve</span>}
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
            <p className="mb-4 text-sm text-fg-muted">Perguntas frequentes</p>
            <SplitText id="faq" text="Antes de começar" className="font-display text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="text-xl leading-none text-fg-subtle transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-6 sm:px-6">
        <div className="relative mx-auto max-w-[88rem] overflow-hidden rounded-[2rem] border border-white/[0.06] bg-[#0d1012]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_70%_at_75%_60%,var(--color-emerald-soft),transparent_70%)]" aria-hidden />
          <div className="relative grid items-end gap-8 px-6 pt-14 sm:px-12 md:grid-cols-[1fr_auto] md:pt-20">
            <div className="pb-14 md:pb-20">
              <SplitText text="Organize o primeiro equipamento em dois minutos." className="max-w-2xl font-display text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.04em]" />
              <Reveal as="p" className="mt-5 max-w-md text-base text-fg-muted">Crie a conta, cadastre um dispositivo e veja o painel tomar forma.</Reveal>
              <Reveal className="mt-8"><ButtonLink href="/cadastro" variant="primary" size="lg" className="rounded-full px-6">Criar conta <ArrowRight className="size-4" /></ButtonLink></Reveal>
            </div>
            <Image src="/lumi/wave.png" alt="" width={260} height={400} className="lumi-float mx-auto h-64 w-auto md:h-80" />
          </div>
        </div>
      </section>
    </>
  );
}
