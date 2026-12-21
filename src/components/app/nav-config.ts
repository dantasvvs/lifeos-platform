import {
  LayoutDashboard, Sparkles, Boxes, ShoppingBag, Wrench, ShieldCheck, FileText, BadgeCheck,
  Globe, Activity, LineChart, Settings,
} from "lucide-react";

import { TONES } from "@/components/lumi/tips";

/** Which live number a menu item shows; filled by NavCounts. */
export type CountKey = "devices" | "products" | "diagnostics" | "documents" | "warranties";

export const NAV_GROUPS = [
  { label: null, items: [
    { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard, exact: true, tone: TONES.emerald },
    { href: "/dashboard/ai", label: "Tecnário AI", icon: Sparkles, tone: TONES.emerald },
  ] },
  { label: "Módulos", items: [
    { href: "/dashboard/dispositivos", label: "Tech Center", icon: Boxes, tone: TONES.emerald, count: "devices" },
    { href: "/dashboard/compras", label: "Smart Buy", icon: ShoppingBag, tone: TONES.amber, count: "products" },
    { href: "/dashboard/diagnosticos", label: "Tech Fix", icon: Wrench, tone: TONES.blue, count: "diagnostics" },
    { href: "/dashboard/protect", label: "Protect", icon: ShieldCheck, exact: true, tone: TONES.paper },
    { href: "/dashboard/documentos", label: "Documentos", icon: FileText, indent: true, tone: TONES.paper, count: "documents" },
    { href: "/dashboard/garantias", label: "Garantias", icon: BadgeCheck, indent: true, tone: TONES.paper, count: "warranties" },
  ] },
  { label: "Em breve", items: [
    { href: "/dashboard/servicos", label: "Digital Hub", icon: Globe, planned: true, tone: TONES.muted },
    { href: "/dashboard/monitor", label: "Monitor", icon: Activity, planned: true, tone: TONES.muted },
    { href: "/dashboard/insights", label: "Insights", icon: LineChart, planned: true, tone: TONES.muted },
  ] },
] as const;

export type NavItem = (typeof NAV_GROUPS)[number]["items"][number];

export const SETTINGS_ITEM = { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings, tone: TONES.muted };
