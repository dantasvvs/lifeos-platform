"use client";
import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { POSE_SRC, tipsFor, type LumiPose } from "./tips";

/* Whether Lumi's tips are shown, kept in localStorage and shared by every tip on screen. */
const KEY = "lifeos:lumi-tips";
const EVENT = "lifeos:lumi-tips";
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener("storage", cb); };
}
const tipsOn = () => localStorage.getItem(KEY) !== "off";
export function useLumiTips(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, tipsOn, () => true);
  const set = (value: boolean) => {
    localStorage.setItem(KEY, value ? "on" : "off");
    window.dispatchEvent(new Event(EVENT));
  };
  return [on, set];
}

export function LumiAvatar({ pose = "idle", size = 40, className, float = false }: { pose?: LumiPose; size?: number; className?: string; float?: boolean }) {
  return (
    <span className={cn("relative inline-block shrink-0", float && "lumi-float", className)} style={{ width: size, height: size }} aria-hidden>
      <Image src={POSE_SRC[pose].bust} alt="" fill sizes={`${size}px`} className="object-contain object-bottom" />
    </span>
  );
}

/** Lumi's tip for the current page, below the page title. */
export function LumiTip({ variant = "inline" }: { variant?: "inline" | "stage" }) {
  const pathname = usePathname();
  const page = tipsFor(pathname);
  const [on, setOn] = useLumiTips();
  const [index, setIndex] = useState(0);
  if (!page || !on) return null;
  const tip = page.tips[index % page.tips.length];
  return (
    <aside aria-label="Dica do Lumi" className={cn("mt-6 flex max-w-3xl items-end gap-3", variant === "stage" && "max-w-2xl")}>
      {variant === "inline" && <LumiAvatar pose={page.pose} size={56} />}
      <div className={cn(
        "relative min-w-0 flex-1 rounded-2xl border px-4 py-3",
        variant === "inline" ? "rounded-bl-sm border-line bg-ink-900" : "lumi-bubble border-white/[0.07] bg-white/[0.035] backdrop-blur-sm md:rounded-br-sm",
      )}>
        <p className="pr-7 text-sm leading-relaxed text-fg">
          <span className="mr-1.5 font-display font-semibold text-emerald">Lumi</span>
          <span aria-live="polite">{tip}</span>
        </p>
        <div className="mt-2 flex gap-4 text-xs">
          {page.tips.length > 1 && (
            <button type="button" onClick={() => setIndex((i) => i + 1)} className="text-fg-muted hover:text-fg">
              Outra dica ({(index % page.tips.length) + 1} de {page.tips.length})
            </button>
          )}
        </div>
        <button type="button" onClick={() => setOn(false)} className="absolute right-2 top-2 grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-ink-800 hover:text-fg" aria-label="Ocultar as dicas do Lumi" title="Ocultar dicas">
          <X className="size-3.5" />
        </button>
      </div>
    </aside>
  );
}
