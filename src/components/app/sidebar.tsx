"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { Lightbulb, Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { NAV_GROUPS, SETTINGS_ITEM } from "./nav-config";
import { LumiAvatar, useLumiTips } from "@/components/lumi/lumi-tip";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function ActiveNav({ onNavigate }: { onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} onNavigate={onNavigate} />;
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const settingsActive = isActive(pathname, SETTINGS_ITEM.href);
  const SettingsIcon = SETTINGS_ITEM.icon;
  return (
    <>

    <nav aria-label="Aplicativo" className="flex-1 overflow-y-auto px-3 py-2">
      {NAV_GROUPS.map((g, gi) => (
        <div key={gi} className="mb-5">
          {g.label && <p className="mb-1.5 px-2 text-xs font-medium text-fg-subtle">{g.label}</p>}
          <ul className="space-y-px">
            {g.items.map((item) => {
              const active = isActive(pathname, item.href, "exact" in item ? item.exact : false);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors",
                      "indent" in item && item.indent && "h-8 pl-8 text-[13px]",
                      active ? "bg-ink-800 font-medium text-fg" : "text-fg-muted hover:bg-ink-850 hover:text-fg",
                      "planned" in item && item.planned && "text-fg-subtle",
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", active ? "text-emerald" : "text-fg-subtle group-hover:text-fg-muted")} strokeWidth={1.6} aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
    <div className="border-t border-line px-3 pt-3">
      <Link
        href={SETTINGS_ITEM.href}
        onClick={onNavigate}
        aria-current={settingsActive ? "page" : undefined}
        className={cn("flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm", settingsActive ? "bg-ink-800 font-medium text-fg" : "text-fg-muted hover:bg-ink-850 hover:text-fg")}
      >
        <SettingsIcon className={cn("size-4", settingsActive ? "text-emerald" : "text-fg-subtle")} strokeWidth={1.6} aria-hidden />
        {SETTINGS_ITEM.label}
      </Link>
    </div>
    </>
  );
}

/** Lumi at the foot of the menu: a way to ask, and to bring the tips back. */
function LumiDock({ onNavigate }: { onNavigate?: () => void }) {
  const [tipsOn, setTipsOn] = useLumiTips();
  return (
    <div className="mx-3 mb-3 flex items-center gap-3 rounded-xl border border-line bg-ink-900 p-2.5">
      <LumiAvatar pose="happy" size={40} />
      <div className="min-w-0 flex-1">
        <Link href="/dashboard/ai" onClick={onNavigate} className="block text-sm font-medium text-fg hover:text-emerald">Perguntar ao Lumi</Link>
        {tipsOn ? (
          <p className="truncate text-xs text-fg-subtle">Dicas ligadas em cada página</p>
        ) : (
          <button type="button" onClick={() => setTipsOn(true)} className="inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg">
            <Lightbulb className="size-3" aria-hidden />Mostrar dicas de novo
          </button>
        )}
      </div>
    </div>
  );
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className="relative"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) { router.push(`/dashboard/busca?q=${encodeURIComponent(q.trim())}`); onDone?.(); }
      }}
    >
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle" aria-hidden />
      <label htmlFor="busca-global" className="sr-only">Buscar no LIFEOS</label>
      <input
        id="busca-global"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar"
        className="h-9 w-full rounded-lg border border-ink-700 bg-ink-900 pl-8 pr-10 text-sm text-fg placeholder:text-fg-subtle focus:border-emerald focus:outline-none"
      />
      <kbd className="pointer-events-none absolute right-2 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded border border-ink-700 text-xs text-fg-subtle">/</kbd>
    </form>
  );
}

export function AppShell({ children, userSlot }: { children: ReactNode; userSlot: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && t && !["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        document.getElementById("busca-global")?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => setOpen(false);
  const sidebar = (
    <>
      <div className="flex h-14 items-center justify-between px-5">
        <Link href="/dashboard" aria-label="LIFEOS — visão geral"><Logo /></Link>
      </div>
      <div className="px-3 pb-3"><SearchBox onDone={() => setOpen(false)} /></div>
      <Suspense fallback={<NavList pathname="" />}><ActiveNav onNavigate={close} /></Suspense>
      <LumiDock onNavigate={close} />
      <div className="border-t border-line px-3 pb-3 pt-3">{userSlot}</div>
    </>
  );

  return (
    <div className="app-shell flex min-h-dvh">
      <aside className="app-rail sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line lg:flex">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-black/60" aria-label="Fechar menu" onClick={() => setOpen(false)} />
          <aside className="app-rail relative flex h-full w-72 max-w-[85vw] animate-fade-in flex-col border-r border-line">
            <button className="absolute right-3 top-3.5 grid size-8 place-items-center rounded-sm text-fg-muted hover:bg-ink-800" onClick={() => setOpen(false)} aria-label="Fechar menu">
              <X className="size-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink-950/90 px-4 backdrop-blur lg:hidden">
          <button className="grid size-9 place-items-center rounded-md text-fg-muted hover:bg-ink-800" onClick={() => setOpen(true)} aria-label="Abrir menu" aria-expanded={open}>
            <Menu className="size-5" />
          </button>
          <Link href="/dashboard" aria-label="LIFEOS"><Logo /></Link>
          <span className="size-9" />
        </header>
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-10 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
