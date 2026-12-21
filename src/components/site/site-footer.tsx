import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const COLS = [
  { title: "Produto", links: [["Conheça o Tecnário", "/conheca"], ["Funcionalidades", "/funcionalidades"], ["Planos", "/planos"], ["Segurança", "/seguranca"], ["Criar conta", "/cadastro"]] },
  { title: "Empresa", links: [["Sobre", "/sobre"], ["Contato", "/contato"]] },
  { title: "Legal", links: [["Privacidade", "/privacidade"], ["Termos de uso", "/termos"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-subtle">
            Gestão tecnológica pessoal e profissional. Equipamentos, compras, diagnósticos e garantias em um só lugar.
          </p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="label mb-3">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="text-[13.5px] text-fg-muted hover:text-fg">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-fg-faint sm:flex-row sm:justify-between">
          <span>© {2026} Tecnário</span>
          <span>Feito para quem quer cuidar bem do que já tem.</span>
        </div>
      </div>
    </footer>
  );
}
