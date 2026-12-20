"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LumiGreeter } from "./lumi-greeter";

const LINES: Record<string, { hello: string; body: string }> = {
  "/login": { hello: "Oi! Que bom te ver de novo.", body: "Entre e eu mostro como estão seus equipamentos e garantias." },
  "/cadastro": { hello: "Oi, eu sou o Lumi!", body: "Crie sua conta e eu ajudo a organizar seus equipamentos, notas fiscais e garantias." },
  "/recuperar-senha": { hello: "Esqueceu a senha? Acontece.", body: "Informe o e-mail da conta e você recebe um link para criar outra." },
  "/redefinir-senha": { hello: "Quase lá.", body: "Escolha uma senha nova e pronto." },
};
const lineFor = (path: string) => LINES[path] ?? LINES["/login"];

/** Large 3D Lumi, waving, for the side panel of the sign-in pages. */
export function AuthLumiStage() {
  const line = lineFor(usePathname());
  return (
    <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center">
      <LumiGreeter mood="waving" poster="/lumi/wave.png" className="h-[min(62vh,560px)] w-full max-w-md" />
      <div className="relative -mt-4 max-w-sm rounded-2xl border border-line bg-ink-900 px-5 py-4 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)]">
        <span className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rotate-45 border-l border-t border-line bg-ink-900" aria-hidden />
        <p className="font-display text-lg font-semibold tracking-tight text-fg">{line.hello}</p>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">{line.body}</p>
      </div>
    </div>
  );
}

/** Small, static Lumi for phones, where the side panel is hidden. */
export function AuthLumiCompact() {
  const line = lineFor(usePathname());
  return (
    <div className="mb-8 flex items-end gap-3 lg:hidden">
      <span className="relative size-16 shrink-0" aria-hidden>
        <Image src="/lumi/wave-bust.png" alt="" fill sizes="64px" className="object-contain object-bottom" priority />
      </span>
      <p className="rounded-2xl rounded-bl-sm border border-line bg-ink-900 px-3.5 py-2.5 text-sm text-fg">
        <span className="font-display font-semibold">{line.hello}</span> <span className="text-fg-muted">{line.body}</span>
      </p>
    </div>
  );
}
