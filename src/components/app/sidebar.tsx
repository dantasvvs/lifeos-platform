"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Lightbulb, Menu, Pin, PinOff, Search, X } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { NAV_GROUPS, SETTINGS_ITEM, type NavItem } from "./nav-config";
import { useNavCounts, type NavCountMap } from "./nav-counts-store";
import { useLumiTips } from "@/components/lumi/lumi-tip";
import { POSE_SRC, lookFor } from "@/components/lumi/tips";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ Pinned state */

const PIN_KEY = "tecnario:rail-pinned";
const PIN_EVENT = "tecnario:rail-pinned";
function subscribePin(cb: () => void) {
  window.addEventListener(PIN_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(PIN_EVENT, cb); window.removeEventListener("storage", cb); };
}
function usePinned(): [boolean, (v: boolean) => void] {
  const pinned = useSyncExternalStore(subscribePin, () => localStorage.getItem(PIN_KEY) === "1", () => false);
  const set = (v: boolean) => {
    localStorage.setItem(PIN_KEY, v ? "1" : "0");
    if (v) document.documentElement.dataset.railPinned = "1"; else delete document.documentElement.dataset.railPinned;
    window.dispatchEvent(new Event(PIN_EVENT));
  };
  return [pinned, set];
}

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

const COLLAPSED = 76;
const EXPANDED = 260;

/* ------------------------------------------------------------------ Menu */

function countFor(item: NavItem | typeof SETTINGS_ITEM, counts: NavCountMap) {
  if (!("count" in item) || !item.count) return null;
  const n = counts[item.count];
  return typeof n === "number" ? n : null;
}
/** Something waiting for the person: shown as a dot even when the rail is closed. */
function attentionFor(item: NavItem | typeof SETTINGS_ITEM, counts: NavCountMap) {
  if (!("count" in item)) return false;
  if (item.count === "diagnostics") return (counts.diagnosticsWaiting ?? 0) > 0;
  if (item.count === "warranties") return (counts.warrantiesSoon ?? 0) > 0;
  return false;
}

function NavLink({ item, active, open, counts, onNavigate, onHover }: {
  item: NavItem | typeof SETTINGS_ITEM; active: boolean; open: boolean; counts: NavCountMap;
  onNavigate?: () => void; onHover: (el: HTMLElement | null) => void;
}) {
  const Icon = item.icon;
  const n = countFor(item, counts);
  const attention = attentionFor(item, counts);
  const indent = "indent" in item && item.indent;
  const planned = "planned" in item && item.planned;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      onMouseEnter={(e) => onHover(e.currentTarget)}
      onFocus={(e) => { onHover(e.currentTarget); e.currentTarget.scrollIntoView({ block: "nearest" }); }}
      aria-current={active ? "page" : undefined}
      data-nav-item={item.href}
      style={{ "--tone": item.tone } as React.CSSProperties}
      title={open ? undefined : item.label}
      className={cn(
        "rail-link group relative z-10 flex h-10 items-center gap-3 rounded-xl px-[14px] text-sm outline-none",
        active ? "font-medium text-fg" : planned ? "text-fg-subtle" : "text-fg-muted hover:text-fg",
      )}
    >
      <span className="relative grid size-5 shrink-0 place-items-center">
        <Icon
          className={cn("rail-icon transition-[color,transform] duration-300", indent ? "size-[17px]" : "size-5", active ? "text-[var(--tone)]" : "text-fg-subtle group-hover:text-[var(--tone)]")}
          strokeWidth={1.7}
          aria-hidden
        />
        {attention && <span className="absolute -right-1 -top-1 size-2 rounded-full bg-amber ring-2 ring-[#0e1011]" aria-hidden />}
      </span>
      <span className={cn("rail-fade flex min-w-0 flex-1 items-center gap-2", indent && "pl-1 text-[13px]")}>
        <span className="truncate">{item.label}</span>
        {planned && <span className="text-xs text-fg-faint">em breve</span>}
        {n !== null && n > 0 && (
          <span className={cn("ml-auto rounded-full px-1.5 text-xs tabular-nums", attention ? "bg-amber-soft text-amber" : "bg-white/[0.05] text-fg-subtle")}>
            {n}
            <span className="sr-only"> {n === 1 ? "item" : "itens"}{attention ? (item.href.includes("garantias") ? ", vence em breve" : ", aguardando você") : ""}</span>
          </span>
        )}
      </span>
    </Link>
  );
}

function NavList({ pathname, open, onNavigate }: { pathname: string; open: boolean; onNavigate?: () => void }) {
  const counts = useNavCounts();
  const box = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ y: number; h: number; tone: string } | null>(null);
  const [hover, setHover] = useState<{ y: number; h: number } | null>(null);
  const [animate, setAnimate] = useState(false);

  const measure = useCallback((el: HTMLElement) => {
    const b = box.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { y: r.top - b.top + box.current!.scrollTop, h: r.height };
  }, []);

  // The emerald (or module-colored) pill slides to the current page.
  useLayoutEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el) { setPill(null); return; }
    setPill({ ...measure(el), tone: el.style.getPropertyValue("--tone") });
    const t = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(t);
  }, [pathname, measure]);

  const onHover = useCallback((el: HTMLElement | null) => setHover(el ? measure(el) : null), [measure]);

  return (
    <div ref={box} className="rail-scroll relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-2" onMouseLeave={() => setHover(null)}>
      {/* Hover highlight, follows the pointer from item to item */}
      <span
        className={cn("pointer-events-none absolute inset-x-3 top-0 rounded-xl bg-white/[0.04]", animate && "transition-[transform,height,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]")}
        style={{ transform: `translateY(${hover?.y ?? pill?.y ?? 0}px)`, height: hover?.h ?? 40, opacity: hover ? 1 : 0 }}
        aria-hidden
      />
      {/* Current page */}
      {pill && (
        <span
          className={cn("rail-pill pointer-events-none absolute inset-x-3 top-0 rounded-xl", animate && "transition-[transform,height,background-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]")}
          style={{ transform: `translateY(${pill.y}px)`, height: pill.h, "--tone": pill.tone } as React.CSSProperties}
          aria-hidden
        />
      )}

      <nav aria-label="Aplicativo">
        {NAV_GROUPS.map((g, gi) => (
          <div key={gi} className={cn(gi > 0 && "mt-3")}>
            {g.label && (
              <div className="relative mb-1 h-6">
                <span id={`rail-group-${gi}`} className="rail-fade absolute inset-y-0 left-[14px] flex items-center text-xs font-medium text-fg-faint">{g.label}</span>
                <span className="rail-unfade absolute left-[18px] top-1/2 h-px w-4 bg-ink-700" aria-hidden />
              </div>
            )}
            <ul className="space-y-0.5" aria-labelledby={g.label ? `rail-group-${gi}` : undefined}>
              {g.items.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} active={isActive(pathname, item.href, "exact" in item ? item.exact : false)} open={open} counts={counts} onNavigate={onNavigate} onHover={onHover} />
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="mt-3 border-t border-line pt-3">
          <NavLink item={SETTINGS_ITEM} active={isActive(pathname, SETTINGS_ITEM.href)} open={open} counts={counts} onNavigate={onNavigate} onHover={onHover} />
        </div>
      </nav>
    </div>
  );
}

function ActiveNav(props: { open: boolean; onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} {...props} />;
}

/* ------------------------------------------------------------------ Lumi in the rail */

/** Lumi at the foot of the menu. He hops and changes pose when the page changes. */
function RailLumi({ open, onNavigate }: { open: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const look = lookFor(pathname);
  const [tipsOn, setTipsOn] = useLumiTips();
  return (
    <div className="mx-3 mb-2 flex items-center gap-3 rounded-2xl p-1.5 transition-colors hover:bg-white/[0.03]">
      <Link href="/dashboard/ai" onClick={onNavigate} aria-label="Perguntar ao Lumi" tabIndex={open ? -1 : 0} className="relative block size-11 shrink-0 rounded-xl" title={open ? undefined : "Perguntar ao Lumi"}>
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--tone)_30%,transparent),transparent)]" style={{ "--tone": look.tone } as React.CSSProperties} aria-hidden />
        <span key={pathname} className="rail-lumi-hop absolute inset-0">
          <Image src={POSE_SRC[look.pose].bust} alt="" fill sizes="44px" className="lumi-float object-contain object-bottom" />
        </span>
      </Link>
      <div className="rail-fade min-w-0 flex-1">
        <Link href="/dashboard/ai" onClick={onNavigate} className="block truncate text-sm font-medium text-fg hover:text-emerald" tabIndex={open ? 0 : -1}>Perguntar ao Lumi</Link>
        {tipsOn ? (
          <button type="button" onClick={() => setTipsOn(false)} className="truncate text-xs text-fg-subtle hover:text-fg" tabIndex={open ? 0 : -1}>Dicas ligadas · ocultar</button>
        ) : (
          <button type="button" onClick={() => setTipsOn(true)} className="inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg" tabIndex={open ? 0 : -1}>
            <Lightbulb className="size-3" aria-hidden />Mostrar dicas
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Search */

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
      <Search className="pointer-events-none absolute left-[15px] top-1/2 size-[18px] -translate-y-1/2 text-fg-subtle" strokeWidth={1.7} aria-hidden />
      <label htmlFor="busca-global" className="sr-only">Buscar no Tecnário</label>
      <input
        id="busca-global"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar"
        className="h-10 w-full rounded-xl border border-white/[0.06] bg-white/[0.03] pl-11 pr-10 text-sm text-fg placeholder:text-fg-subtle transition-colors focus:border-emerald-line focus:bg-white/[0.05] focus:outline-none"
      />
      <kbd className="rail-fade pointer-events-none absolute right-2.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded border border-ink-700 text-xs text-fg-subtle">/</kbd>
    </form>
  );
}

/* ------------------------------------------------------------------ Shell */

function RailBody({ open, pinned, onPin, onNavigate, userSlot, drawer = false }: {
  open: boolean; pinned: boolean; onPin?: () => void; onNavigate?: () => void; userSlot: ReactNode; drawer?: boolean;
}) {
  return (
    <>
      <div className="flex h-[60px] shrink-0 items-center justify-between pl-[26px] pr-3">
        <Link href="/dashboard" onClick={onNavigate} aria-label="Tecnário — visão geral" className="inline-flex shrink-0 items-center gap-2 text-fg">
          <LogoMark />
          <span className="rail-fade font-mono text-sm font-semibold tracking-[0.18em]">LIFE<span className="text-fg-subtle">OS</span></span>
        </Link>
        {!drawer && (
          <button
            type="button"
            onClick={onPin}
            className="rail-fade grid size-8 place-items-center rounded-lg text-fg-subtle hover:bg-white/[0.05] hover:text-fg"
            aria-pressed={pinned}
            aria-label="Manter o menu aberto"
            title={pinned ? "Menu fixo: clique para recolher" : "Manter o menu aberto"}
            tabIndex={open ? 0 : -1}
          >
            {pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
          </button>
        )}
      </div>
      <div className="shrink-0 px-3 pb-3"><SearchBox onDone={onNavigate} /></div>
      <Suspense fallback={<NavList pathname="" open={open} />}><ActiveNav open={open} onNavigate={onNavigate} /></Suspense>
      <Suspense fallback={null}><RailLumi open={open} onNavigate={onNavigate} /></Suspense>
      <div className="shrink-0 border-t border-line px-3 py-3 [&>div]:px-[6px]">{userSlot}</div>
    </>
  );
}

export function AppShell({ children, userSlot, countsSlot }: { children: ReactNode; userSlot: ReactNode; countsSlot?: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const [pinned, setPinned] = usePinned();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const open = pinned || hovered || focused;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && t && !["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        const input = document.querySelector<HTMLInputElement>(window.matchMedia("(min-width: 1024px)").matches ? "#rail #busca-global" : "#busca-global");
        if (!window.matchMedia("(min-width: 1024px)").matches) setDrawer(true);
        input?.focus();
      }
      if (e.key === "Escape") {
        const inRail = (document.activeElement as HTMLElement | null)?.closest("#rail");
        if (inRail) { setFocused(false); document.querySelector<HTMLElement>(".app-shell main")?.focus({ preventScroll: true }); }
        setDrawer(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const enter = () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHovered(true), 90); };
  const leave = () => { if (hoverTimer.current) clearTimeout(hoverTimer.current); hoverTimer.current = setTimeout(() => setHovered(false), 160); };
  const close = () => setDrawer(false);

  // Mobile drawer: focus moves into it, the page behind becomes inert, and
  // focus returns to the menu button when it closes.
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pageColumn = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    const page = pageColumn.current;
    if (drawer) {
      wasOpen.current = true;
      page?.setAttribute("inert", "");
      closeButton.current?.focus();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      page?.removeAttribute("inert");
      menuButton.current?.focus();
    }
    return () => page?.removeAttribute("inert");
  }, [drawer]);

  return (
    <div className="app-shell flex min-h-dvh">
      {countsSlot}
      {/* Desktop rail: a slim column of icons that opens over the page on hover or focus, or stays open when pinned. */}
      <div className="rail-slot hidden shrink-0 transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:block" style={{ width: pinned ? EXPANDED : COLLAPSED }}>
        <aside
          id="rail"
          data-open={open ? "true" : "false"}
          onMouseEnter={enter}
          onMouseLeave={leave}
          onFocus={() => setFocused(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false); }}
          onClick={(e) => {
            // A mouse click on a menu link should not leave the rail held open by focus.
            if (e.detail > 0 && (e.target as HTMLElement).closest("a")) { (document.activeElement as HTMLElement | null)?.blur(); setFocused(false); setHovered(false); }
          }}
          className={cn(
            "app-rail rail fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden border-r border-line transition-[width,box-shadow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
            open && !pinned && "shadow-[24px_0_80px_-20px_rgba(0,0,0,0.85)]",
          )}
          style={{ width: open ? EXPANDED : COLLAPSED }}
        >
          <RailBody open={open} pinned={pinned} onPin={() => { if (pinned) { (document.activeElement as HTMLElement | null)?.blur(); setFocused(false); } setPinned(!pinned); setHovered(false); }} userSlot={userSlot} />
        </aside>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-[2px]" aria-label="Fechar menu" tabIndex={-1} onClick={close} />
          <aside
            data-open="true"
            className="app-rail rail drawer-in relative flex h-full w-72 max-w-[85vw] flex-col border-r border-line"
            onKeyDown={(e) => {
              // Keep Tab inside the open drawer.
              if (e.key !== "Tab") return;
              const items = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])')].filter((el) => el.tabIndex >= 0 && el.offsetParent);
              if (!items.length) return;
              const first = items[0], last = items[items.length - 1];
              if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
              else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }}
          >
            <button ref={closeButton} className="absolute right-3 top-4 z-10 grid size-8 place-items-center rounded-lg text-fg-muted hover:bg-ink-800" onClick={close} aria-label="Fechar menu">
              <X className="size-4" />
            </button>
            <RailBody open pinned={false} onNavigate={close} userSlot={userSlot} drawer />
          </aside>
        </div>
      )}

      <div ref={pageColumn} className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink-950/90 px-4 backdrop-blur lg:hidden">
          <button ref={menuButton} className="grid size-9 place-items-center rounded-md text-fg-muted hover:bg-ink-800" onClick={() => setDrawer(true)} aria-label="Abrir menu" aria-expanded={drawer}>
            <Menu className="size-5" />
          </button>
          <Link href="/dashboard" aria-label="Tecnário"><Logo /></Link>
          <span className="size-9" />
        </header>
        <main id="conteudo" tabIndex={-1} className="mx-auto w-full outline-none max-w-6xl flex-1 px-5 py-8 sm:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
