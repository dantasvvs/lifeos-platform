import type { Metadata } from "next";
import { PlannedModule } from "@/components/app/planned-module";
export const metadata: Metadata = { title: "Monitor" };
export default function Page() {
  return <PlannedModule code="MONITOR" title="Monitor" purpose="Saúde dos equipamentos ao longo do tempo."
    scope={["Registro periódico de armazenamento, bateria e temperatura", "Lembretes de atualização de sistema e drivers", "Integração opcional com um agente local instalado pelo usuário", "Histórico de saúde por equipamento"]}
    today={[{ label: "Registrar manutenções no Tech Center", href: "/dashboard/dispositivos" }, { label: "Investigar um problema no Tech Fix", href: "/dashboard/diagnosticos/novo" }]} />;
}
