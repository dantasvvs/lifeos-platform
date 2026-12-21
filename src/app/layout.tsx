import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
// Display face for the signed-in app and Lumi's voice.
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], display: "swap", weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: { default: "Tecnário — Gestão tecnológica pessoal e profissional", template: "%s · Tecnário" },
  description:
    "Inventário de equipamentos, análise de compras, diagnóstico técnico guiado e central de garantias e documentos, conectados a um assistente de IA que conhece a sua tecnologia.",
  applicationName: "Tecnário",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Tecnário",
    title: "Tecnário — Gestão tecnológica pessoal e profissional",
    description: "Você não precisa entender de tecnologia para administrar sua tecnologia.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0c0d", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks that scripts run, so text waiting for an entrance animation starts hidden instead of flashing. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{if(localStorage.getItem('tecnario:rail-pinned')==='1')document.documentElement.dataset.railPinned='1'}catch(e){}" }} />
      </head>
      <body className="flex min-h-full flex-col bg-ink-950 text-fg">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-emerald focus:px-3 focus:py-2 focus:text-ink-950">
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
