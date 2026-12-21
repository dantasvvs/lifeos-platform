"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { gsap, MOTION, prefersReducedMotion } from "@/components/motion/gsap";
import { Logo } from "@/components/brand/logo";
import { useAuthCue, type AuthCue } from "@/components/auth/auth-cue";
import { LumiGreeter } from "./lumi-greeter";
import { setLumiMood, useLumiMoodOverride } from "./lumi-bus";
import { cn } from "@/lib/utils";

type Line = { hello: string; body: string };
type Route = "/login" | "/cadastro" | "/recuperar-senha" | "/redefinir-senha";

const LINES: Record<Route, Line> = {
  "/login": { hello: "Oi! Que bom te ver de novo.", body: "Entre e eu mostro como estão seus equipamentos e garantias." },
  "/cadastro": { hello: "Oi, eu sou o Lumi!", body: "Crie sua conta e eu ajudo a organizar seus equipamentos, notas fiscais e garantias." },
  "/recuperar-senha": { hello: "Esqueceu a senha? Acontece.", body: "Informe o e-mail da conta e você recebe um link para criar outra." },
  "/redefinir-senha": { hello: "Quase lá.", body: "Escolha uma senha nova e pronto." },
};

/** What Lumi says while something happens in the form. Route-specific lines win over the shared ones. */
const CUE_LINES: Record<AuthCue, Line> = {
  name: { hello: "Prazer!", body: "Escreva o nome que você quer ver no seu painel." },
  email: { hello: "Estou ouvindo.", body: "Use o e-mail com que você criou a conta." },
  password: { hello: "Pode digitar, não estou olhando.", body: "Se precisar conferir, use o botão de mostrar senha." },
  pending: { hello: "Só um instante…", body: "Estou conferindo os dados." },
  error: { hello: "Hmm, algo não bateu.", body: "Confira o aviso no formulário e tente de novo." },
  success: { hello: "Pronto!", body: "Deu tudo certo." },
};
const ROUTE_CUE_LINES: Partial<Record<Route, Partial<Record<AuthCue, Line>>>> = {
  "/cadastro": {
    email: { hello: "Estou ouvindo.", body: "Use um e-mail que você abre com frequência. É por ele que você entra." },
    password: { hello: "Pode digitar, não estou olhando.", body: "Use pelo menos 8 caracteres." },
    pending: { hello: "Só um instante…", body: "Estou criando sua conta." },
    success: { hello: "Conta criada!", body: "Agora é só abrir o link que enviamos para o seu e-mail." },
  },
  "/recuperar-senha": {
    pending: { hello: "Só um instante…", body: "Estou enviando o link." },
    success: { hello: "Link a caminho.", body: "Abra o e-mail e siga o link para criar uma senha nova." },
  },
  "/redefinir-senha": {
    password: { hello: "Pode digitar, não estou olhando.", body: "Pelo menos 8 caracteres, e a mesma senha nos dois campos." },
    pending: { hello: "Só um instante…", body: "Estou salvando a senha nova." },
  },
};

const routeOf = (path: string): Route => (path in LINES ? (path as Route) : "/login");

function useLine() {
  const route = routeOf(usePathname());
  const cue = useAuthCue();
  const line = cue ? ROUTE_CUE_LINES[route]?.[cue] ?? CUE_LINES[cue] : LINES[route];
  return { line, cue, key: `${route}:${cue ?? "hello"}` };
}

const EMERALD = "#2fbf8a";
const AMBER = "#e0b15a";

/** True from the lg breakpoint up; false on the server and on phones. */
function useDesktop() {
  return useSyncExternalStore(
    (cb) => { const mq = matchMedia("(min-width: 1024px)"); mq.addEventListener("change", cb); return () => mq.removeEventListener("change", cb); },
    () => matchMedia("(min-width: 1024px)").matches,
    () => false,
  );
}

/**
 * The dark stage on the left of the sign-in pages: the 3D Lumi under a soft
 * key light, a tinted glow that follows the cursor, and his speech bubble.
 * He reacts to the form through the Lumi bus.
 */
export function AuthLumiStage() {
  const { line, cue, key } = useLine();
  const override = useLumiMoodOverride();
  const desktop = useDesktop();
  const tint = override === "confused" || cue === "error" ? AMBER : EMERALD;

  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => setLumiMood(null), []);

  // The stage opens up once, when the sign-in pages are first shown.
  useEffect(() => {
    if (prefersReducedMotion() || !stageRef.current) return;
    const tween = gsap.from(stageRef.current, { clipPath: "inset(6% 6% 6% 6% round 2rem)", opacity: 0, duration: 1.3, ease: MOTION.ease });
    return () => { tween.revert(); };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }, []);

  return (
    <div
      ref={stageRef}
      onPointerMove={onPointerMove}
      className="relative h-full overflow-hidden rounded-[2rem] border border-white/[0.06] bg-[#0d1012]"
      style={{ ["--tint" as string]: tint }}
    >
      {/* Light: a warm key from above, a tinted glow that follows the cursor */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(255,244,230,0.06),transparent_70%)]" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 transition-[background] duration-700"
        style={{ background: "radial-gradient(40% 36% at var(--mx,50%) var(--my,58%), color-mix(in srgb, var(--tint) 14%, transparent), transparent 70%)" }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-x-0 top-[30%] flex justify-center overflow-hidden" aria-hidden>
        <span
          className="whitespace-nowrap font-display text-[clamp(4rem,8.5vw,10rem)] font-bold leading-none tracking-[-0.05em] transition-colors duration-700"
          style={{ color: "color-mix(in srgb, var(--tint) 9%, transparent)" }}
        >
          TECNÁRIO
        </span>
      </div>
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" aria-hidden />

      {/* Lumi */}
      <div className="absolute inset-x-0 bottom-0 top-[24%]">
        {desktop ? (
          <LumiGreeter mood={override ?? "waving"} tint={tint} poster="/lumi/wave.png" className="absolute inset-0" />
        ) : (
          <Image src="/lumi/wave.png" alt="" fill sizes="50vw" className="object-contain object-bottom" />
        )}
      </div>

      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-7">
        <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/60" aria-label="Voltar para a página inicial"><Logo /></Link>
      </div>

      {/* Speech bubble */}
      <div className="absolute left-1/2 top-[11%] w-[min(86%,25rem)] -translate-x-1/2">
        <div
          key={key}
          className="relative rounded-2xl border border-white/[0.08] bg-black/45 px-5 py-4 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-md motion-safe:animate-mode-in"
        >
          <p className="font-display text-lg font-semibold tracking-tight text-fg">
            <span className="mr-2 transition-colors duration-500" style={{ color: tint }}>Lumi</span>{line.hello}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{line.body}</p>
          <span className="absolute -bottom-[7px] left-1/2 size-3.5 -translate-x-1/2 rotate-45 border-b border-r border-white/[0.08] bg-[#121516]" aria-hidden />
        </div>
      </div>

      <p className="absolute bottom-6 left-7 text-sm text-fg-subtle">Seus dados ficam só na sua conta.</p>
    </div>
  );
}

const BUST: Record<AuthCue | "hello", string> = {
  hello: "/lumi/wave-bust.png",
  name: "/lumi/idle-bust.png",
  email: "/lumi/idle-bust.png",
  password: "/lumi/think-bust.png",
  pending: "/lumi/think-bust.png",
  error: "/lumi/tip-bust.png",
  success: "/lumi/happy-bust.png",
};
const BUSTS = [...new Set(Object.values(BUST))];

/** Phones: a floating Lumi bust and his bubble above the form, reacting the same way. */
export function AuthLumiCompact() {
  const { line, cue, key } = useLine();
  const src = BUST[cue ?? "hello"];
  const bust = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  // A little hop each time his pose changes.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (prefersReducedMotion()) return;
    bust.current?.animate(
      [
        { transform: "none" },
        { transform: "translateY(-8px) scale(1.05, 0.96)", offset: 0.3 },
        { transform: "translateY(1px) scale(0.98, 1.03)", offset: 0.6 },
        { transform: "none" },
      ],
      { duration: 600, easing: "cubic-bezier(.3,1.4,.5,1)" },
    );
  }, [src]);

  return (
    <div className="mb-8 flex items-end gap-3 lg:hidden">
      <span className="lumi-float relative size-16 shrink-0" aria-hidden>
        <span ref={bust} className="absolute inset-0">
          {BUSTS.map((s) => (
            <Image
              key={s}
              src={s}
              alt=""
              fill
              sizes="64px"
              priority={s === BUST.hello}
              className={cn("object-contain object-bottom transition-opacity duration-200", s === src ? "opacity-100" : "opacity-0")}
            />
          ))}
        </span>
      </span>
      <p key={key} className="min-w-0 rounded-2xl rounded-bl-sm border border-line bg-ink-900 px-3.5 py-2.5 text-sm text-fg motion-safe:animate-fade-in">
        <span className="font-display font-semibold">{line.hello}</span> <span className="text-fg-muted">{line.body}</span>
      </p>
    </div>
  );
}
