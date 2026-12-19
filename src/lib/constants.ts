export const DEVICE_CATEGORIES = {
  computer: "Computador",
  notebook: "Notebook",
  smartphone: "Smartphone",
  tablet: "Tablet",
  monitor: "Monitor",
  cpu: "Processador",
  gpu: "Placa de vídeo",
  ram: "Memória RAM",
  ssd: "SSD",
  hdd: "HD",
  motherboard: "Placa-mãe",
  psu: "Fonte",
  peripheral: "Periférico",
  other: "Outro eletrônico",
} as const;
export type DeviceCategory = keyof typeof DEVICE_CATEGORIES;

/** Categories that are typically installed inside another device. */
export const COMPONENT_CATEGORIES: DeviceCategory[] = ["cpu", "gpu", "ram", "ssd", "hdd", "motherboard", "psu"];

export const DEVICE_STATUS = {
  active: "Em uso",
  in_repair: "Em manutenção",
  stored: "Guardado",
  sold: "Vendido",
  retired: "Descartado",
} as const;

export const DEVICE_CONDITION = {
  new: "Novo",
  excellent: "Excelente",
  good: "Bom",
  fair: "Regular",
  poor: "Ruim",
} as const;

export const DOCUMENT_KINDS = {
  invoice: "Nota fiscal",
  receipt: "Comprovante",
  manual: "Manual",
  warranty: "Certificado de garantia",
  contract: "Contrato",
  other: "Outro",
} as const;

export const WARRANTY_KINDS = {
  manufacturer: "Fabricante",
  extended: "Estendida",
  store: "Loja",
  insurance: "Seguro",
} as const;

export const DIAGNOSTIC_CATEGORIES = {
  computer: "Computador",
  windows: "Windows",
  smartphone: "Smartphone",
  internet: "Internet",
  wifi: "Wi-Fi",
  peripheral: "Periféricos",
  app: "Aplicativos",
  game: "Jogos",
  software: "Softwares",
} as const;

export const DIAGNOSTIC_STATUS = {
  open: "Em andamento",
  waiting_user: "Aguardando você",
  resolved: "Resolvido",
  abandoned: "Arquivado",
} as const;

export const PRODUCT_STATUS = {
  wishlist: "Lista de desejos",
  considering: "Em análise",
  purchased: "Comprado",
  discarded: "Descartado",
} as const;

export const PLANS = {
  free: { name: "Essencial", aiRequestsPerMonth: 60, storageMb: 200, devices: 25 },
  pro: { name: "Pro", aiRequestsPerMonth: 1500, storageMb: 5000, devices: 500 },
  business: { name: "Equipe", aiRequestsPerMonth: 6000, storageMb: 25000, devices: 5000 },
} as const;
export type PlanId = keyof typeof PLANS;

/** Internal plan for the platform owner. Not listed publicly; assignable only from the database. */
export const OWNER_PLAN = {
  name: "Dono",
  aiRequestsPerMonth: Number.POSITIVE_INFINITY,
  storageMb: Number.POSITIVE_INFINITY,
  devices: Number.POSITIVE_INFINITY,
} as const;

export type Plan = { name: string; aiRequestsPerMonth: number; storageMb: number; devices: number };

export function getPlan(id: string | null | undefined): Plan {
  if (id === "owner") return OWNER_PLAN;
  return PLANS[(id ?? "free") as PlanId] ?? PLANS.free;
}

export function isUnlimited(n: number) {
  return !Number.isFinite(n);
}
