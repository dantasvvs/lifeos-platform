import type { Metadata } from "next";
import { PublicHero } from "@/components/site/public-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Por que o Tecnário existe e como pensamos a gestão de tecnologia pessoal e profissional.",
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <>
      <PublicHero
        label="Sobre o Tecnário"
        title="Tecnologia virou patrimônio. Faltava um jeito simples de administrá-la."
        intro="Quem trabalha, estuda ou empreende acumula notebooks, celulares, monitores, periféricos e assinaturas. As informações sobre eles ficam espalhadas em e-mails, caixas e memória. O Tecnário reúne tudo em um só lugar."
      />
      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-3">
        {[
          ["O problema", "Garantias vencem sem ninguém perceber. Notas fiscais somem quando mais se precisa delas. Uma compra de componente é feita sem saber se é compatível. Um problema técnico consome uma tarde inteira de buscas."],
          ["A abordagem", "Começamos pelo inventário: saber o que você tem. Em cima dele, ferramentas práticas — comparação de compras, diagnóstico guiado e controle de documentos — que funcionam mesmo sem usar a IA."],
          ["O papel da IA", "O assistente é uma camada sobre os seus dados, não um chat genérico. Ele consulta o que está cadastrado, mostra o que consultou e é instruído a dizer quando não sabe."],
        ].map(([t, b]) => (
          <div key={t} className="border-t border-ink-700 pt-5">
            <h2 className="text-[17px] font-semibold">{t}</h2>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">{b}</p>
          </div>
        ))}
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="label mb-4">Princípios</p>
          <ul className="grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2">
            {[
              ["Utilidade antes de novidade", "Cada tela precisa resolver algo concreto no dia a dia."],
              ["Honestidade com dados", "Nada de preços inventados ou números de enfeite. Mostramos de onde cada dado veio."],
              ["Privacidade por padrão", "Você controla o que a IA pode ver e pode exportar ou apagar tudo."],
              ["Simplicidade", "Linguagem clara para quem não é especialista, sem esconder detalhes de quem é."],
            ].map(([t, b]) => (
              <li key={t} className="bg-ink-950 p-6">
                <p className="font-medium">{t}</p>
                <p className="mt-1.5 text-[13.5px] text-fg-subtle">{b}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10"><ButtonLink href="/cadastro" variant="primary">Criar conta</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
