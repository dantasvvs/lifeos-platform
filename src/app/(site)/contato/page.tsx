import type { Metadata } from "next";
import Link from "next/link";
import { PublicHero } from "@/components/site/public-page";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contato e suporte",
  description: "Fale com a equipe do Tecnário sobre suporte, planos, parcerias ou segurança.",
  alternates: { canonical: "/contato" },
};

export default function ContatoPage() {
  return (
    <>
      <PublicHero label="Contato" title="Fale com a equipe." intro="Use o formulário para dúvidas de suporte, interesse nos planos pagos ou relatos de segurança." />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6 text-sm text-fg-muted">
          <div>
            <p className="label mb-2">Antes de escrever</p>
            <p>Muitas respostas estão nas <Link href="/#faq" className="text-fg underline underline-offset-4">perguntas frequentes</Link> e na página de <Link href="/seguranca" className="text-fg underline underline-offset-4">segurança</Link>.</p>
          </div>
          <div>
            <p className="label mb-2">Já tem conta?</p>
            <p>Seus dados podem ser exportados ou removidos diretamente em Configurações › Privacidade, sem precisar de contato.</p>
          </div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
