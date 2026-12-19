import type { Metadata } from "next";
import { Suspense } from "react";
import { TourExperience } from "@/components/tour/experience";

export const metadata: Metadata = {
  title: "Conheça o LIFEOS",
  description: "Conheça o LIFEOS com o Lumi: a proposta, os módulos TECH CENTER, SMART BUY, TECH FIX, PROTECT e LIFEOS AI, e como falar com a equipe.",
  alternates: { canonical: "/conheca" },
  openGraph: {
    title: "Conheça o LIFEOS",
    description: "Seus equipamentos, compras e garantias em um único lugar.",
    images: [{ url: "/lumi/poster.png", alt: "Lumi, o mascote do LIFEOS" }],
  },
};

export default function ConhecaPage() {
  return (
    <Suspense>
      <TourExperience />
    </Suspense>
  );
}
