/*
  What Lumi says on each page of the app. Every tip describes something the
  product really does today; keep them in step with the features.
*/
export type LumiPose = "idle" | "wave" | "happy" | "think" | "tip" | "scan";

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
    prefix: "/dashboard/dispositivos/", pose: "tip", tips: [
      "Registre cada manutenção aqui embaixo, com data e custo. O histórico fica junto do equipamento.",
      "Envie a nota fiscal deste equipamento em Documentos e vincule a ele. A garantia passa a ser acompanhada.",
      "Use Perguntar à IA para tirar dúvidas sobre este equipamento com os dados que já estão cadastrados.",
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
    // A prefix ending in "/" matches only the pages below it (e.g. one equipment, not the list).
    const hit = t.prefix.endsWith("/") ? pathname.startsWith(t.prefix) && pathname.length > t.prefix.length : pathname === t.prefix || pathname.startsWith(`${t.prefix}/`);
    if (hit && (!best || t.prefix.length > best.prefix.length)) best = t;
  }
  return best;
}

export const POSE_SRC: Record<LumiPose, { full: string; bust: string }> = {
  idle: { full: "/lumi/idle.png", bust: "/lumi/idle-bust.png" },
  wave: { full: "/lumi/wave.png", bust: "/lumi/wave-bust.png" },
  happy: { full: "/lumi/happy.png", bust: "/lumi/happy-bust.png" },
  think: { full: "/lumi/think.png", bust: "/lumi/think-bust.png" },
  tip: { full: "/lumi/tip.png", bust: "/lumi/tip-bust.png" },
  scan: { full: "/lumi/scan.png", bust: "/lumi/scan-bust.png" },
};

/* ------------------------------------------------------------------ Lumi per module */

/** Moods the 3D character knows; kept as strings here so this file stays server-safe. */
export type StageMood = "idle" | "waving" | "scanning" | "thinking" | "pointing" | "celebrating" | "listening";

export interface ModuleLook {
  prefix: string;
  /** Accent of the module: the menu pill, the header light and Lumi's eyes. */
  tone: string;
  mood: StageMood;
  /** Still image used before the 3D loads, on phones and without WebGL. */
  pose: LumiPose;
}

export const TONES = { emerald: "#2fbf8a", amber: "#e0b15a", blue: "#8fb3d9", paper: "#e9e3d4", muted: "#8f9591" } as const;

export const MODULE_LOOKS: ModuleLook[] = [
  { prefix: "/dashboard", tone: TONES.emerald, mood: "waving", pose: "wave" },
  { prefix: "/dashboard/ai", tone: TONES.emerald, mood: "listening", pose: "idle" },
  { prefix: "/dashboard/dispositivos", tone: TONES.emerald, mood: "scanning", pose: "scan" },
  { prefix: "/dashboard/compras", tone: TONES.amber, mood: "thinking", pose: "think" },
  { prefix: "/dashboard/diagnosticos", tone: TONES.blue, mood: "pointing", pose: "tip" },
  { prefix: "/dashboard/protect", tone: TONES.paper, mood: "celebrating", pose: "happy" },
  { prefix: "/dashboard/documentos", tone: TONES.paper, mood: "pointing", pose: "tip" },
  { prefix: "/dashboard/garantias", tone: TONES.paper, mood: "scanning", pose: "scan" },
  { prefix: "/dashboard/busca", tone: TONES.emerald, mood: "scanning", pose: "scan" },
  { prefix: "/dashboard/configuracoes", tone: TONES.muted, mood: "idle", pose: "idle" },
  { prefix: "/dashboard/servicos", tone: TONES.muted, mood: "thinking", pose: "think" },
  { prefix: "/dashboard/monitor", tone: TONES.muted, mood: "thinking", pose: "think" },
  { prefix: "/dashboard/insights", tone: TONES.muted, mood: "thinking", pose: "think" },
];

export function lookFor(pathname: string): ModuleLook {
  let best = MODULE_LOOKS[0];
  for (const l of MODULE_LOOKS) {
    if ((pathname === l.prefix || pathname.startsWith(`${l.prefix}/`)) && l.prefix.length > best.prefix.length) best = l;
  }
  return best;
}
