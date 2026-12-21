/*
  Text for /conheca. It repeats what the rest of the public site says about
  Tecnário (home and /funcionalidades); keep them in step when a module changes.
*/
import { Bot, Boxes, ShieldCheck, ShoppingBag, Wrench, type LucideIcon } from "lucide-react";

export const INTRO = {
  title: "Seus equipamentos, compras e garantias em um único lugar.",
  lead: "Você não precisa entender de tecnologia para administrar sua tecnologia. O Tecnário registra o que você tem, acompanha prazos e responde dúvidas com base nos seus próprios dados.",
  status: "Todos os módulos disponíveis hoje estão na conta gratuita.",
};

export const STEPS = [
  { title: "Cadastre", body: "Adicione seus equipamentos. Um computador pode ter processador, placa de vídeo, memória e armazenamento registrados como componentes." },
  { title: "Anexe", body: "Envie notas fiscais e certificados. As datas de garantia passam a ser acompanhadas e você recebe alertas antes do vencimento." },
  { title: "Pergunte", body: "Use o assistente para planejar upgrades, comparar compras ou resolver um problema. Ele consulta o que você cadastrou antes de responder." },
];

export const PRINCIPLES = [
  { title: "Seus dados ficam só na sua conta", body: "As regras de acesso ficam no próprio banco de dados: cada conta enxerga apenas o que é dela." },
  { title: "A IA mostra o que consultou", body: "Cada resposta do assistente indica quais dados foram lidos para chegar nela." },
  { title: "Nada muda sem sua confirmação", body: "Ações do assistente que alteram dados ficam pendentes até você aprovar." },
];

export type ModuleId = "tech-center" | "smart-buy" | "tech-fix" | "protect" | "ai";

export interface TourModule {
  id: ModuleId;
  icon: LucideIcon;
  code: string;
  name: string;
  title: string;
  summary: string;
  details: string[];
}

export const MODULES: TourModule[] = [
  {
    id: "tech-center", icon: Boxes, code: "01", name: "TECH CENTER", title: "Inventário de equipamentos",
    summary: "Computadores, celulares, monitores e cada componente instalado, com especificações, valor pago, estado, garantia, documentos e histórico de manutenção.",
    details: [
      "Computadores, notebooks, smartphones, tablets, monitores, periféricos e outros eletrônicos.",
      "Componentes vinculados ao equipamento onde estão instalados.",
      "Marca, modelo, especificações, data e valor de compra, estado e foto.",
    ],
  },
  {
    id: "smart-buy", icon: ShoppingBag, code: "02", name: "SMART BUY", title: "Compras com critério",
    summary: "Compare produtos lado a lado, confira se cabem no orçamento e se são compatíveis com o que você já tem.",
    details: [
      "Comparação de 2 a 4 produtos, com destaque para as diferenças.",
      "Orçamentos e verificação de quais opções cabem neles.",
      "Origem do preço sempre indicada: hoje, informada por você.",
    ],
  },
  {
    id: "tech-fix", icon: Wrench, code: "03", name: "TECH FIX", title: "Diagnóstico guiado",
    summary: "Descreva o problema e siga uma etapa por vez. Cada resultado atualiza as hipóteses.",
    details: [
      "Computadores, Windows, smartphones, internet, Wi-Fi, periféricos, aplicativos e jogos.",
      "Roteiro básico de verificação disponível mesmo sem IA.",
      "Histórico salvo para continuar depois.",
    ],
  },
  {
    id: "protect", icon: ShieldCheck, code: "04", name: "PROTECT", title: "Garantias e documentos",
    summary: "Notas fiscais, comprovantes e manuais vinculados a cada equipamento, com alertas antes de a garantia acabar.",
    details: [
      "PDF, imagem ou texto, até 10 MB por arquivo.",
      "Datas de aquisição e vencimento, com alertas configuráveis.",
      "Leitura de documentos por IA, com confirmação antes de salvar.",
    ],
  },
  {
    id: "ai", icon: Bot, code: "05", name: "Tecnário AI", title: "Assistente central",
    summary: "Um assistente que consulta equipamentos, garantias, documentos, compras e diagnósticos antes de responder.",
    details: [
      "Chat com histórico de conversas.",
      "Exibe as consultas feitas em cada resposta.",
      "Ações que alteram dados ficam pendentes até sua confirmação.",
    ],
  },
];

export const PLANNED = ["DIGITAL HUB", "MONITOR", "TECH CYCLE", "INSIGHTS"];
