"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

/** Destructive action with an inline two-step confirmation (no browser dialogs). */
export function ConfirmButton({
  action, label, confirmLabel = "Confirmar exclusão", description, size = "sm",
}: {
  action: () => Promise<void>; label: string; confirmLabel?: string; description?: string; size?: "sm" | "md";
}) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (!asking) return <Button variant="danger" size={size} onClick={() => setAsking(true)}>{label}</Button>;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirmação">
      {description && <span className="text-xs text-fg-muted">{description}</span>}
      <Button variant="danger" size={size} disabled={pending} onClick={() => start(() => action())}>
        {pending ? "Excluindo…" : confirmLabel}
      </Button>
      <Button variant="ghost" size={size} onClick={() => setAsking(false)} disabled={pending}>Cancelar</Button>
    </div>
  );
}
