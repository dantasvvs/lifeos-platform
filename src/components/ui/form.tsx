import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-ink-700 bg-ink-900 px-3 text-sm text-fg placeholder:text-fg-faint transition-colors hover:border-ink-600 focus:border-emerald focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-emerald/25 disabled:opacity-60 aria-[invalid=true]:border-danger/70";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-9", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24 py-2 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "h-9 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23737975%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:12px] bg-[right_10px_center] bg-no-repeat pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Field({
  label, htmlFor, hint, error, children, className, optional,
}: {
  label: string; htmlFor: string; hint?: string; error?: string; children: ReactNode; className?: string; optional?: boolean;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-baseline justify-between text-[13px] font-medium text-fg-muted">
        {label}
        {optional && <span className="label normal-case tracking-normal">opcional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-xs text-danger">{error}</p>
      ) : hint ? (
        <p className="text-xs text-fg-subtle">{hint}</p>
      ) : null}
    </div>
  );
}

export function Checkbox({ label, description, className, ...props }: ComponentProps<"input"> & { label: string; description?: string }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 py-2", className)}>
      <input
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-xs border border-ink-600 bg-ink-900 checked:border-emerald checked:bg-emerald checked:bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%230b0c0d%22 stroke-width=%223.5%22><path d=%22M5 12l5 5 9-10%22/></svg>')] bg-center bg-no-repeat"
        {...props}
      />
      <span className="grid gap-0.5">
        <span className="text-sm text-fg">{label}</span>
        {description && <span className="text-xs text-fg-subtle">{description}</span>}
      </span>
    </label>
  );
}

export function FormMessage({ state }: { state?: { error?: string; success?: string } | null }) {
  if (!state?.error && !state?.success) return null;
  return (
    <p
      role={state.error ? "alert" : "status"}
      className={cn(
        "rounded-md border px-3 py-2 text-[13px]",
        state.error ? "border-danger/30 bg-danger-soft text-danger" : "border-emerald-line bg-emerald-soft text-emerald",
      )}
    >
      {state.error ?? state.success}
    </p>
  );
}
