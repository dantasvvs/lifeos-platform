"use client";
import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/form";
import { cn } from "@/lib/utils";

/** A password field with a button that shows or hides what was typed. */
export function PasswordInput({ className, id, ...props }: Omit<ComponentProps<"input">, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative" data-lumi-cue="password">
      <Input id={id} type={shown ? "text" : "password"} className={cn("pr-12", className)} {...props} />
      <button
        type="button"
        aria-controls={id}
        aria-pressed={shown}
        aria-label={shown ? "Ocultar senha" : "Mostrar senha"}
        title={shown ? "Ocultar senha" : "Mostrar senha"}
        // Keep the caret in the field when the button is clicked with a mouse.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setShown((s) => !s)}
        className="absolute inset-y-1 right-1 grid w-10 place-items-center rounded-[0.6rem] text-fg-subtle transition-colors hover:bg-white/[0.04] hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/60"
      >
        {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
