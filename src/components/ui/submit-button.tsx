"use client";
import { useFormStatus } from "react-dom";
import { Button } from "./button";
import type { ComponentProps } from "react";

export function SubmitButton({
  children, pendingLabel, variant = "primary", ...props
}: ComponentProps<typeof Button> & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending || props.disabled} aria-busy={pending} {...props}>
      {pending && <span className="size-3 animate-spin rounded-full border-[1.5px] border-current border-r-transparent" aria-hidden />}
      {pending ? pendingLabel ?? "Salvando…" : children}
    </Button>
  );
}
