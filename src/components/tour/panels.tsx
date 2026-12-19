"use client";
import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, Lock, MessageSquareText, Sparkles } from "lucide-react";
import { sendContact, type ContactState } from "@/app/(site)/contato/actions";
import { ProtectVisual, SmartBuyVisual, TechCenterVisual, TechFixVisual } from "@/components/site/home-visuals";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";
import { INTRO, MODULES, PLANNED, PRINCIPLES, STEPS, type ModuleId, type TourModule } from "./content";
import type { Mode, Mood } from "./signals";

/** Staggered entrance; the global reduced-motion rule turns it off. */
const enter = (i: number) => ({ style: { animationDelay: `${60 + i * 55}ms` }, className: "animate-mode-in" });

// ---------------------------------------------------------------- About
export function AboutPanel({ go }: { go: (m: Mode) => void }) {
  return (
    <div className="space-y-12">
      <header {...enter(0)}>
        <p className="label mb-3">Gestão tecnológica pessoal</p>
        <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl">{INTRO.title}</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">{INTRO.lead}</p>
        <p className="mt-6 inline-flex items-start gap-2.5 rounded-md border border-emerald-line bg-emerald-soft px-3.5 py-2.5 text-sm text-fg">
          <span className="relative mt-1.5 flex size-2 shrink-0">
            <span className="absolute inline-flex size-full rounded-full bg-emerald opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald" />
          </span>
          {INTRO.status}
        </p>
      </header>

      <section {...enter(1)} aria-labelledby="como-funciona">
        <h3 id="como-funciona" className="label mb-5">Como funciona</h3>
        <ol className="relative space-y-7 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-ink-700">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[32px_1fr] gap-4">
              <span className="relative grid size-8 place-items-center rounded-full border border-emerald-line bg-ink-950 font-mono text-sm text-emerald">{i + 1}</span>
              <div className="pt-0.5">
                <p className="text-base font-medium">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-fg-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section {...enter(2)} aria-labelledby="principios">
        <h3 id="principios" className="label mb-4">Princípios</h3>
        <ul className="grid gap-3 sm:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="rounded-lg border border-line bg-ink-900/40 p-4 transition-colors hover:border-ink-700">
              <Lock className="size-4 text-emerald" aria-hidden />
              <p className="mt-3 text-sm font-medium">{p.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <div {...enter(3)} className={cn(enter(3).className, "flex flex-wrap gap-3")}>
        <button type="button" onClick={() => go("modulos")} className="inline-flex h-11 items-center gap-2 rounded-md bg-emerald px-5 text-sm font-medium text-ink-950 transition-colors hover:bg-emerald-strong">
          Ver os módulos <ArrowRight className="size-4" />
        </button>
        <Link href="/cadastro" className="inline-flex h-11 items-center gap-2 rounded-md border border-ink-700 px-5 text-sm font-medium text-fg transition-colors hover:bg-ink-900">
          Criar conta gratuita
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Modules
function AiVisual() {
  return (
    <div className="mt-6 space-y-2.5 rounded-md border border-line bg-ink-950/70 p-3.5 text-sm" role="img" aria-label="Exemplo: pergunta ao assistente com a consulta indicada">
      <p className="ml-auto w-fit max-w-[85%] rounded-md bg-ink-800 px-3 py-2">Qual garantia vence primeiro?</p>
      <p className="inline-flex items-center gap-1.5 font-mono text-xs text-fg-subtle"><Sparkles className="size-3 text-emerald" aria-hidden />Consultou garantias</p>
      <p className="max-w-[90%] rounded-md border border-line px-3 py-2 text-fg-muted">A do monitor, em 42 dias. Quer que eu crie um lembrete?</p>
    </div>
  );
}

const VISUALS: Record<ModuleId, () => React.ReactNode> = {
  "tech-center": TechCenterVisual,
  "smart-buy": SmartBuyVisual,
  "tech-fix": TechFixVisual,
  protect: ProtectVisual,
  ai: AiVisual,
};

function ModuleCard({ module: m, index, onFocusChange }: { module: TourModule; index: number; onFocusChange: (on: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const Icon = m.icon;
  const Visual = VISUALS[m.id];
  const id = `modulo-${m.id}`;
  return (
    <article
      {...enter(index)}
      className={cn("group flex flex-col rounded-lg border border-line bg-ink-900/40 p-5 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink-700 hover:bg-ink-900 motion-reduce:hover:translate-y-0", enter(index).className)}
      onPointerEnter={() => onFocusChange(true)}
      onPointerLeave={() => onFocusChange(false)}
      aria-labelledby={`${id}-t`}
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-md border border-line bg-ink-950 text-amber"><Icon className="size-4" aria-hidden /></span>
        <span className="font-mono text-xs tracking-[0.14em] text-fg-subtle">{m.code} · {m.name}</span>
      </div>
      <h3 id={`${id}-t`} className="mt-4 text-lg font-semibold">{m.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{m.summary}</p>
      <Visual />
      <div className={cn("grid transition-[grid-template-rows] duration-300", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <ul id={`${id}-d`} className="overflow-hidden text-sm leading-relaxed text-fg-muted" hidden={!open}>
          {m.details.map((d) => <li key={d} className="mt-2 flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-amber" />{d}</li>)}
        </ul>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-sm">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={`${id}-d`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
          {open ? "Menos detalhes" : "Mais detalhes"} <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
        <Link href={`/funcionalidades#${m.id}`} className="inline-flex items-center gap-1 text-fg-muted hover:text-fg">
          Página do módulo <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}

export function ModulesPanel({ onLook }: { onLook: (on: boolean) => void }) {
  return (
    <div>
      <header {...enter(0)}>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Módulos</h2>
        <p className="mt-2 max-w-xl text-base text-fg-muted">Cada módulo cuida de uma parte da sua vida tecnológica. Os exemplos abaixo usam dados fictícios.</p>
      </header>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {MODULES.map((m, i) => <ModuleCard key={m.id} module={m} index={i + 1} onFocusChange={onLook} />)}
        <aside {...enter(MODULES.length + 1)} className={cn(enter(MODULES.length + 1).className, "rounded-lg border border-dashed border-ink-700 p-5")}>
          <p className="label">Em planejamento</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PLANNED.map((p) => <li key={p} className="rounded-xs border border-line px-2 py-1 font-mono text-xs text-fg-subtle">{p}</li>)}
          </ul>
          <p className="mt-3 text-sm text-fg-muted">Sem promessa de data.</p>
          <Link href="/funcionalidades" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald hover:underline">
            Todas as funcionalidades <ArrowRight className="size-3.5" />
          </Link>
        </aside>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Contact
export function ContactPanel({ setMood, onType }: { setMood: (m: Mood) => void; onType: () => void }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, null);
  const [sent, setSent] = useState(0);

  useEffect(() => {
    if (pending) setMood("thinking");
  }, [pending, setMood]);
  useEffect(() => {
    if (state?.success) setMood("happy");
    else if (state?.error) setMood("confused");
  }, [state, setMood]);

  return (
    <div className="space-y-10">
      <header {...enter(0)}>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Fale com a equipe</h2>
        <p className="mt-2 max-w-xl text-base text-fg-muted">Dúvidas sobre a conta, planos, segurança ou sugestões. O Lumi fica de olho enquanto você escreve.</p>
      </header>

      <ul {...enter(1)} className={cn(enter(1).className, "grid gap-3 sm:grid-cols-2")}>
        {[
          { href: "/seguranca", title: "Segurança", body: "Como seus dados são protegidos." },
          { href: "/planos", title: "Planos", body: "O que cada plano inclui." },
        ].map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="group flex h-full items-start justify-between gap-3 rounded-lg border border-line bg-ink-900/40 p-4 transition-colors hover:border-info/50 hover:bg-ink-900">
              <span>
                <span className="block text-sm font-medium">{l.title}</span>
                <span className="mt-1 block text-sm text-fg-muted">{l.body}</span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>

      <section {...enter(2)} aria-labelledby="mensagem" className={cn(enter(2).className, "rounded-lg border border-line bg-ink-900/40 p-5 sm:p-6")}>
        <h3 id="mensagem" className="inline-flex items-center gap-2 text-lg font-semibold"><MessageSquareText className="size-5 text-info" aria-hidden />Mande uma mensagem</h3>
        {state?.success ? (
          <div className="mt-4 space-y-4">
            <FormMessage state={state} />
            <button type="button" onClick={() => { setSent((n) => n + 1); setMood("idle"); }} className="text-sm text-fg-muted underline underline-offset-2 hover:text-fg">Enviar outra mensagem</button>
          </div>
        ) : (
          <form
            key={sent}
            action={action}
            className="mt-4 grid gap-4"
            onFocus={() => setMood("listening")}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMood("idle"); }}
            onInput={onType}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome" htmlFor="tour-name"><Input id="tour-name" name="name" required autoComplete="name" /></Field>
              <Field label="E-mail" htmlFor="tour-email"><Input id="tour-email" name="email" type="email" required autoComplete="email" /></Field>
            </div>
            <Field label="Assunto" htmlFor="tour-subject">
              <Select id="tour-subject" name="subject" defaultValue="suporte">
                <option value="suporte">Suporte</option>
                <option value="comercial">Comercial</option>
                <option value="seguranca">Segurança e privacidade</option>
                <option value="planos">Planos</option>
                <option value="outro">Outro assunto</option>
              </Select>
            </Field>
            <Field label="Mensagem" htmlFor="tour-message"><Textarea id="tour-message" name="message" required minLength={10} rows={5} /></Field>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <FormMessage state={state} />
            <div><SubmitButton pendingLabel="Enviando…">Enviar mensagem</SubmitButton></div>
          </form>
        )}
      </section>
    </div>
  );
}
