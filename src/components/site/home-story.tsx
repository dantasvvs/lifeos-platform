"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Stage } from "@/components/tour/stage";
import { createSignals, nowSeconds, type CharacterSignals, type Mood } from "@/components/tour/signals";
import { SplitText } from "@/components/motion/reveal";
import { gsap, MOTION, prefersReducedMotion } from "@/components/motion/gsap";
import { ButtonLink } from "@/components/ui/button";
import { ProtectVisual, SmartBuyVisual, TechCenterVisual, TechFixVisual } from "./home-visuals";
import { cn } from "@/lib/utils";

/*
  Opening of the home page: one 3D Lumi stays pinned beside the text while the
  reader scrolls from the introduction through the four modules. Each block he
  passes changes his pose, the color of his eyes and the large word behind him.
*/

type Beat = {
  id: string; word: string; mood: Mood; tint: string; line: string;
  name?: string; title?: string; body?: string; href?: string; Visual?: () => React.JSX.Element;
};

const BEATS: Beat[] = [
  { id: "inicio", word: "TECNÁRIO", mood: "waving", tint: "#2fbf8a", line: "Oi! Eu sou o Lumi. Vou te mostrar como funciona." },
  {
    id: "tech-center", word: "Tech Center", mood: "scanning", tint: "#2fbf8a", line: "Eu leio a ficha de cada equipamento e de cada peça.",
    name: "Tech Center", title: "Tudo o que você tem, com ficha completa.",
    body: "Computadores, celulares, monitores e cada componente instalado, com especificações, valor pago, garantia, documentos e histórico de manutenção.",
    href: "/funcionalidades#tech-center", Visual: TechCenterVisual,
  },
  {
    id: "smart-buy", word: "Smart Buy", mood: "thinking", tint: "#e0b15a", line: "Antes de comprar, eu comparo com o que você já tem.",
    name: "Smart Buy", title: "Compras com critério, não por impulso.",
    body: "Compare de 2 a 4 produtos lado a lado, confira se cabem no orçamento e se são compatíveis com seus equipamentos. Os preços vêm de você, com a origem sempre indicada.",
    href: "/funcionalidades#smart-buy", Visual: SmartBuyVisual,
  },
  {
    id: "tech-fix", word: "Tech Fix", mood: "pointing", tint: "#8fb3d9", line: "Uma etapa por vez, até achar a causa.",
    name: "Tech Fix", title: "Diagnóstico guiado, passo a passo.",
    body: "Descreva o problema e siga uma etapa por vez. Cada resultado atualiza as hipóteses, e o histórico fica salvo para você continuar depois.",
    href: "/funcionalidades#tech-fix", Visual: TechFixVisual,
  },
  {
    id: "protect", word: "Protect", mood: "celebrating", tint: "#e9e3d4", line: "Eu aviso antes de qualquer garantia vencer.",
    name: "Protect", title: "Notas e garantias sempre à mão.",
    body: "Notas fiscais, comprovantes e manuais ligados a cada equipamento, com vencimentos acompanhados e alerta antes de a garantia acabar.",
    href: "/funcionalidades#protect", Visual: ProtectVisual,
  },
];

export function HomeStory() {
  const [initial] = useState(() => ({ ...createSignals("sobre"), mood: "waving" as Mood, tint: BEATS[0].tint }));
  const signals = useRef<CharacterSignals>(initial);
  const [version, setVersion] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [active, setActive] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReducedMotion(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The block in the middle of the screen is the active one.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = beatRefs.current.indexOf(e.target as HTMLElement);
          if (i >= 0) setActive(i);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of beatRefs.current) if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  // Tell Lumi.
  useEffect(() => {
    const s = signals.current;
    const beat = BEATS[active];
    s.mood = beat.mood;
    s.moodAt = nowSeconds();
    s.tint = beat.tint;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- repaint the on-demand 3D frame
    setVersion((v) => v + 1);
  }, [active]);

  // Intro: the stage opens up, then the rest of the hero follows.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(stageRef.current, { clipPath: "inset(8% 8% 8% 8% round 2.5rem)", opacity: 0, duration: 1.4, ease: MOTION.ease });
      gsap.from("[data-hero-after]", { opacity: 0, y: 18, duration: 0.9, ease: MOTION.easeSoft, stagger: 0.08, delay: 0.75 });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Soft light that follows the cursor across the stage.
  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }, []);

  const onPoke = useCallback(() => {
    const s = signals.current;
    s.pokeAt = nowSeconds();
    s.pokeCount += 1;
    setVersion((v) => v + 1);
  }, []);

  const beat = BEATS[active];

  return (
    <div ref={heroRef} className="relative">
      <div className="mx-auto grid max-w-[88rem] gap-x-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* Text column */}
        <div className="relative z-10">
          {/* Hero */}
          <section id="inicio" ref={(el) => { beatRefs.current[0] = el; }} className="flex min-h-[70svh] flex-col justify-center py-14 lg:min-h-svh lg:py-24" aria-labelledby="home-title">
            <p data-hero-after className="mb-6 inline-flex items-center gap-2 text-sm text-fg-muted">
              <span className="size-1.5 rounded-full bg-emerald" aria-hidden />Gestão tecnológica pessoal
            </p>
            <SplitText
              as="h1"
              id="home-title"
              onScroll={false}
              delay={0.35}
              text="Seus equipamentos, compras e garantias em um único lugar."
              className="font-display text-[clamp(2.6rem,5.6vw,5.4rem)] font-semibold leading-[0.98] tracking-[-0.04em]"
            />
            <p data-hero-after className="mt-7 max-w-lg text-lg leading-relaxed text-fg-muted">
              Você não precisa entender de tecnologia para administrar sua tecnologia. O Tecnário registra o que você tem, acompanha prazos e responde dúvidas com base nos seus próprios dados.
            </p>
            <div data-hero-after className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/cadastro" variant="primary" size="lg" className="rounded-full px-6">Criar conta gratuita <ArrowRight className="size-4" /></ButtonLink>
              <ButtonLink href="/conheca" size="lg" className="rounded-full px-6">Conversar com o Lumi</ButtonLink>
            </div>
            <ul data-hero-after className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-subtle">
              {["Sem cartão de crédito", "Dados isolados por usuário", "Exportação a qualquer momento"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="size-3.5 text-emerald" aria-hidden />{t}</li>
              ))}
            </ul>
          </section>

          {/* Modules, one per screen */}
          <h2 className="sr-only">Módulos</h2>
          {BEATS.slice(1).map((b, i) => {
            const Visual = b.Visual!;
            return (
              <section
                key={b.id}
                id={b.id}
                ref={(el) => { beatRefs.current[i + 1] = el; }}
                className="flex min-h-[85svh] flex-col justify-center py-16 lg:min-h-svh"
                aria-labelledby={`${b.id}-t`}
              >
                <p className="mb-4 flex items-center gap-2 text-sm font-medium" style={{ color: b.tint }}>
                  <span className="h-px w-8" style={{ background: b.tint }} aria-hidden />{b.name}
                </p>
                <SplitText id={`${b.id}-t`} text={b.title!} className="font-display text-[clamp(2rem,3.8vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
                <p className="mt-5 max-w-lg text-base leading-relaxed text-fg-muted">{b.body}</p>
                <div className="mt-8 max-w-lg rounded-2xl border border-line bg-ink-900/60 p-4">
                  <Visual />
                </div>
                <Link href={b.href!} className="group mt-6 inline-flex w-fit items-center gap-1.5 text-sm text-fg-muted hover:text-fg">
                  Ver o que o {b.name} faz <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </section>
            );
          })}
        </div>
        {/* Pinned stage (right on desktop, on top on phones) */}
        <div className="order-first lg:order-none">
          <div className="sticky top-14 z-0 h-[62svh] pt-3 lg:h-[calc(100svh-3.5rem)] lg:py-4">
            <div
              ref={stageRef}
              onPointerMove={onPointerMove}
              className="relative h-full overflow-hidden rounded-[2rem] border border-white/[0.06] bg-[#0d1012]"
              style={{ ["--tint" as string]: beat.tint }}
            >
              {/* Light: a warm key from above and a tinted glow that follows the cursor */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_0%,rgba(255,244,230,0.07),transparent_70%)]" aria-hidden />
              <div
                className="pointer-events-none absolute inset-0 transition-[background] duration-700"
                style={{ background: "radial-gradient(38% 34% at var(--mx,50%) var(--my,55%), color-mix(in srgb, var(--tint) 16%, transparent), transparent 70%)" }}
                aria-hidden
              />
              {/* The big word behind Lumi */}
              <div className="pointer-events-none @container absolute inset-x-0 top-[14%] flex h-[42%] items-center justify-center overflow-hidden" aria-hidden>
                {BEATS.map((b, i) => (
                  <span
                    key={b.id}
                    className={cn(
                      "absolute whitespace-nowrap font-display text-[min(13vw,16cqw,13rem)] font-bold leading-none tracking-[-0.05em] transition-all duration-700 ease-out",
                      i === active ? "translate-y-0 opacity-100" : i < active ? "-translate-y-16 opacity-0" : "translate-y-16 opacity-0",
                    )}
                    style={{ color: `color-mix(in srgb, ${b.tint} 13%, transparent)` }}
                  >
                    {b.word}
                  </span>
                ))}
              </div>
              {/* Grain */}
              <div className="grain pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" aria-hidden />

              <div className="absolute inset-x-0 bottom-0 top-[6%]">
                <Stage
                  signals={signals}
                  version={version}
                  reducedMotion={reducedMotion}
                  panelSide="right"
                  onSelectMode={onPoke}
                  onPoke={onPoke}
                  caption={null}
                  poster="/lumi/wave.png"
                />
              </div>

              {/* Lumi's line */}
              <div className="pointer-events-none absolute left-1/2 top-5 w-[min(88%,26rem)] -translate-x-1/2 sm:top-7" aria-live="polite">
                <p key={beat.id} className="animate-mode-in rounded-2xl border border-white/[0.07] bg-black/40 px-4 py-2.5 text-center text-sm text-fg backdrop-blur-md">
                  <span className="mr-1.5 font-display font-semibold" style={{ color: beat.tint }}>Lumi</span>{beat.line}
                </p>
              </div>

              {/* Progress through the story */}
              <ol className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5" aria-label="Partes da apresentação">
                {BEATS.map((b, i) => (
                  <li key={b.id}>
                    <a href={`#${b.id}`} aria-label={b.name ?? "Início"} aria-current={i === active ? "step" : undefined} className="block py-2">
                      <span className={cn("block h-1 rounded-full transition-all duration-500", i === active ? "w-8" : "w-3 bg-white/20")} style={i === active ? { background: b.tint } : undefined} />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
