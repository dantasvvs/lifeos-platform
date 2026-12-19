import type { Metadata } from "next";
import { PlannedModule } from "@/components/app/planned-module";
export const metadata: Metadata = { title: "Insights" };
export default function Page() {
  return <PlannedModule code="INSIGHTS" title="Insights" purpose="Relatórios sobre gastos e ciclo de vida da sua tecnologia."
    scope={["Gastos por categoria e por ano", "Custo total de propriedade (compra + manutenção)", "Previsão de troca baseada em idade e uso", "Exportação de relatórios (TECH CYCLE)"]}
    today={[{ label: "Pedir à IA um resumo do patrimônio", href: "/dashboard/ai?pergunta=Fa%C3%A7a%20um%20resumo%20do%20meu%20patrim%C3%B4nio%20tecnol%C3%B3gico." }, { label: "Ver totais na visão geral", href: "/dashboard" }]} />;
}
