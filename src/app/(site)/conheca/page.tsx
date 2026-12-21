import type { Metadata } from "next";
import { Suspense } from "react";
import { TourExperience } from "@/components/tour/experience";

export const metadata: Metadata = {
  title: "Conheça o Tecnário",
  description: "Conheça o Tecnário com o Lumi: a proposta, os módulos TECH CENTER, SMART BUY, TECH FIX, PROTECT e Tecnário AI, e como falar com a equipe.",
  alternates: { canonical: "/conheca" },
  openGraph: {
    title: "Conheça o Tecnário",
    description: "Seus equipamentos, compras e garantias em um único lugar.",
    images: [{ url: "/lumi/poster.png", alt: "Lumi, o mascote do Tecnário" }],
  },
};

export default function ConhecaPage() {
  return (
    <Suspense>
      <TourExperience />
    </Suspense>
  );
}
