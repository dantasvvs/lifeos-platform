import type { Metadata } from "next";
import { Download } from "lucide-react";
import { PageHeader, Section } from "@/components/ui/misc";
import { buttonClass } from "@/components/ui/button";
import { WipeForm } from "../forms";

export const metadata: Metadata = { title: "Privacidade" };

export default function PrivacidadeConfigPage() {
  return (
    <>
      <PageHeader title="Privacidade e dados" crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Configurações", href: "/dashboard/configuracoes" }, { label: "Privacidade" }]} />
      <Section title="Exportar">
        <p className="mb-4 max-w-xl text-sm text-fg-muted">Baixe um arquivo JSON com tudo o que está na sua conta: perfil, equipamentos, documentos (metadados), garantias, compras, diagnósticos, conversas, memórias e registro de consumo da IA.</p>
        <a href="/api/export" className={buttonClass("secondary")} download><Download className="size-4" /> Exportar meus dados</a>
      </Section>
      <Section title="Apagar dados">
        <p className="mb-4 max-w-xl text-sm text-fg-muted">Remove permanentemente todos os registros e arquivos da sua conta. Esta ação não pode ser desfeita. Sua conta de acesso continua existindo; para encerrá-la, entre em contato pelo suporte.</p>
        <WipeForm />
      </Section>
    </>
  );
}
