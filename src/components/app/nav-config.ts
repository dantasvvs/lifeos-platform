import {
  LayoutDashboard, Sparkles, Boxes, ShoppingBag, Wrench, ShieldCheck, FileText, BadgeCheck,
  Globe, Activity, LineChart, Settings,
} from "lucide-react";

export const NAV_GROUPS = [
  { label: null, items: [
    { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/ai", label: "LIFEOS AI", icon: Sparkles },
  ] },
  { label: "Módulos", items: [
    { href: "/dashboard/dispositivos", label: "Tech Center", icon: Boxes },
    { href: "/dashboard/compras", label: "Smart Buy", icon: ShoppingBag },
    { href: "/dashboard/diagnosticos", label: "Tech Fix", icon: Wrench },
    { href: "/dashboard/protect", label: "Protect", icon: ShieldCheck, exact: true },
    { href: "/dashboard/documentos", label: "Documentos", icon: FileText, indent: true },
    { href: "/dashboard/garantias", label: "Garantias", icon: BadgeCheck, indent: true },
  ] },
  { label: "Em desenvolvimento", items: [
    { href: "/dashboard/servicos", label: "Digital Hub", icon: Globe, planned: true },
    { href: "/dashboard/monitor", label: "Monitor", icon: Activity, planned: true },
    { href: "/dashboard/insights", label: "Insights", icon: LineChart, planned: true },
  ] },
] as const;

export const SETTINGS_ITEM = { href: "/dashboard/configuracoes", label: "Configurações", icon: Settings };
