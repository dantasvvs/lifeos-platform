/*
  What Lumi says on each page of the app. Every tip describes something the
  product really does today; keep them in step with the features.
*/
export type LumiPose = "idle" | "wave" | "happy" | "think" | "tip";

export interface PageTips {
  /** Longest matching prefix wins. */
  prefix: string;
  pose: LumiPose;
  tips: string[];
}

export const PAGE_TIPS: PageTips[] = [
  {
    prefix: "/dashboard/dispositivos", pose: "tip", tips: [
      "Cadastre os componentes do computador, como processador, memória e SSD, ligados ao equipamento. Assim eu consigo avaliar se um upgrade é compatível.",
      "Informe o valor pago: o total do seu patrimônio aparece na visão geral, separado por categoria.",
      "Na página de cada equipamento você registra manutenções e envia a nota fiscal. A garantia passa a ser acompanhada.",
    ],
  },
  {
    prefix: "/dashboard/compras", pose: "think", tips: [
      "Compare de 2 a 4 produtos lado a lado. Eu destaco o que muda entre eles.",
      "Crie um orçamento e eu mostro quais opções cabem nele.",
      "Escolha um equipamento-alvo para conferir se a compra é compatível com o que você já tem.",
      "Os preços são os que você informa. Eu sempre indico a origem do valor.",
    ],
  },
  {
    prefix: "/dashboard/diagnosticos", pose: "think", tips: [
      "Descreva o problema com suas palavras: o que acontece, desde quando e o que mudou antes disso.",
      "Uma etapa por vez: cada resposta sua atualiza as hipóteses.",
      "Pode parar no meio. O histórico fica salvo e você continua depois.",
    ],
  },
  {
    prefix: "/dashboard/documentos", pose: "tip", tips: [
      "Envie notas fiscais, comprovantes, manuais e certificados em PDF, imagem ou texto, com até 10 MB.",
      "Vincule o documento ao equipamento: assim tudo sobre ele fica na mesma página.",
      "Posso ler o documento e sugerir as datas da garantia. Nada é salvo sem a sua confirmação.",
    ],
  },
  {
    prefix: "/dashboard/garantias", pose: "tip", tips: [
      "Eu aviso antes de cada garantia vencer. A antecedência do alerta você ajusta em Configurações.",
      "Uma garantia estendida pode ser cadastrada junto com a de fábrica, no mesmo equipamento.",
    ],
  },
  {
    prefix: "/dashboard/protect", pose: "tip", tips: [
      "Aqui ficam juntos os documentos e as garantias. Vencimentos próximos aparecem primeiro.",
      "Envie a nota fiscal assim que comprar: é o documento que mais faz falta na hora do conserto.",
    ],
  },
  {
    prefix: "/dashboard/configuracoes", pose: "idle", tips: [
      "Em Inteligência artificial você escolhe quais dados eu posso consultar.",
      "Em Privacidade você baixa todos os seus dados em um arquivo ou apaga tudo o que está na conta.",
      "Em Inteligência artificial você também guarda memórias: fatos que eu levo em conta em todas as conversas.",
    ],
  },
  {
    prefix: "/dashboard/busca", pose: "idle", tips: [
      "Aperte / em qualquer tela para buscar equipamentos, documentos, compras e diagnósticos.",
    ],
  },
];

export function tipsFor(pathname: string): PageTips | null {
  let best: PageTips | null = null;
  for (const t of PAGE_TIPS) {
    if ((pathname === t.prefix || pathname.startsWith(`${t.prefix}/`)) && (!best || t.prefix.length > best.prefix.length)) best = t;
  }
  return best;
}

export const POSE_SRC: Record<LumiPose, { full: string; bust: string }> = {
  idle: { full: "/lumi/idle.png", bust: "/lumi/idle-bust.png" },
  wave: { full: "/lumi/wave.png", bust: "/lumi/wave-bust.png" },
  happy: { full: "/lumi/happy.png", bust: "/lumi/happy-bust.png" },
  think: { full: "/lumi/think.png", bust: "/lumi/think-bust.png" },
  tip: { full: "/lumi/tip.png", bust: "/lumi/tip-bust.png" },
};
