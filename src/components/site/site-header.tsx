"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { scrollToTop } from "@/components/motion/smooth-scroll";

const NAV = [
  { href: "/funcionalidades", label: "Funcionalidades" },
  { href: "/seguranca", label: "Segurança" },
  { href: "/planos", label: "Planos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
  { href: "/conheca", label: "Conheça" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link
          href="/"
          aria-label="Tecnário — página inicial"
          onClick={(e) => {
            setOpen(false);
            // Already on the home page: go back to the top instead of doing nothing.
            if (pathname === "/") { e.preventDefault(); scrollToTop(); }
          }}
        >
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={pathname === n.href ? "page" : undefined}
                  className={cn(
                    "rounded-sm px-3 py-1.5 text-[13.5px] text-fg-muted transition-colors hover:text-fg",
                    pathname === n.href && "text-fg",
                  )}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <ButtonLink href="/login" variant="ghost" size="sm">Entrar</ButtonLink>
          <ButtonLink href="/cadastro" variant="primary" size="sm">Criar conta</ButtonLink>
        </div>
        <button
          type="button"
          className="grid size-9 place-items-center rounded-md text-fg-muted hover:bg-ink-800 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label="Principal (mobile)" className="border-t border-line px-5 pb-5 lg:hidden">
          <ul className="divide-y divide-line">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block py-3 text-[15px] text-fg-muted hover:text-fg">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <ButtonLink href="/login" onClick={() => setOpen(false)}>Entrar</ButtonLink>
            <ButtonLink href="/cadastro" variant="primary" onClick={() => setOpen(false)}>Criar conta</ButtonLink>
          </div>
        </nav>
      )}
    </header>
  );
}
