import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: { default: "LIFEOS — Gestão tecnológica pessoal e profissional", template: "%s · LIFEOS" },
  description:
    "Inventário de equipamentos, análise de compras, diagnóstico técnico guiado e central de garantias e documentos, conectados a um assistente de IA que conhece a sua tecnologia.",
  applicationName: "LIFEOS",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "LIFEOS",
    title: "LIFEOS — Gestão tecnológica pessoal e profissional",
    description: "Você não precisa entender de tecnologia para administrar sua tecnologia.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0c0d", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-ink-950 text-fg">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-emerald focus:px-3 focus:py-2 focus:text-ink-950">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
