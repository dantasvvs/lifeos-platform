"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { LumiGreeter } from "@/components/lumi/lumi-greeter";
import { POSE_SRC, lookFor, type StageMood } from "@/components/lumi/tips";
import { useLumiMoodOverride } from "@/components/lumi/lumi-bus";
import { cn } from "@/lib/utils";

/** True from the md breakpoint up; false on the server and on phones. */
function useWide() {
  return useSyncExternalStore(
    (cb) => { const mq = matchMedia("(min-width: 768px)"); mq.addEventListener("change", cb); return () => mq.removeEventListener("change", cb); },
    () => matchMedia("(min-width: 768px)").matches,
    () => false,
  );
}

/**
 * Lumi for the current page: 3D and doing the module's action on larger
 * screens, a floating still on phones (and while the 3D loads).
 */
export function PageLumi({ mood, className, sizes = "240px", still = false }: { mood?: StageMood; className?: string; sizes?: string; still?: boolean }) {
  const look = lookFor(usePathname());
  const wide = useWide();
  const override = useLumiMoodOverride();
  const poster = POSE_SRC[look.pose].full;
  return (
    <div className={cn("relative", className)}>
      {wide && !still ? (
        <LumiGreeter mood={override ?? mood ?? look.mood} tint={look.tone} poster={poster} className="absolute inset-0" />
      ) : (
        <Image src={poster} alt="" fill sizes={sizes} className="lumi-float object-contain object-bottom" />
      )}
    </div>
  );
}

/** The header panel of every app page, lit in the module's color; the light follows the pointer. */
export function StageHeader({ children }: { children: ReactNode }) {
  const look = lookFor(usePathname());
  const ref = useRef<HTMLElement>(null);
  return (
    <header
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
      className="page-stage relative mb-10 overflow-hidden rounded-[1.75rem] border border-white/[0.06] bg-[#0d1012]"
      style={{ "--tone": look.tone } as React.CSSProperties}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(38%_90%_at_88%_75%,color-mix(in_srgb,var(--tone)_17%,transparent),transparent_70%)]" aria-hidden />
      <div className="page-stage-light pointer-events-none absolute inset-0" aria-hidden />
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay" aria-hidden />
      {children}
    </header>
  );
}
