import type { Metadata } from "next";
import { PlannedModule } from "@/components/app/planned-module";
export const metadata: Metadata = { title: "Digital Hub" };
export default function Page() {
  return <PlannedModule code="DIGITAL HUB" title="Digital Hub" purpose="Assinaturas, contas e serviços digitais em um só lugar."
    scope={["Cadastro de assinaturas (streaming, nuvem, software) com valor e ciclo", "Datas de renovação com alertas", "Custo mensal e anual consolidado", "Vínculo de serviços aos equipamentos que os utilizam"]}
    today={[{ label: "Criar um alerta de renovação manual em Protect", href: "/dashboard/protect" }, { label: "Guardar contratos e comprovantes em Documentos", href: "/dashboard/documentos" }]} />;
}
