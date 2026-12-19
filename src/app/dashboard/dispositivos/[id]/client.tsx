"use client";
import { useActionState, useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { DeviceForm, type DeviceFormValues } from "../device-form";
import type { FormState } from "../actions";

export function EditDevice({
  action, userId, initial, parents,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  userId: string; initial: DeviceFormValues; parents: Array<{ id: string; name: string }>;
}) {
  const [open, setOpen] = useState(false);
  if (!open) return <Button onClick={() => setOpen(true)}><Pencil className="size-3.5" /> Editar</Button>;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4 sm:p-10" role="dialog" aria-modal="true" aria-label="Editar equipamento">
      <div className="mx-auto max-w-2xl animate-fade-in rounded-md border border-ink-700 bg-ink-900 p-6">
        <h2 className="mb-5 text-[15px] font-semibold">Editar equipamento</h2>
        <DeviceForm action={action} userId={userId} initial={initial} parents={parents} submitLabel="Salvar alterações" onCancel={() => setOpen(false)} />
      </div>
    </div>
  );
}

export function MaintenanceForm({ action, today }: { action: (prev: FormState, fd: FormData) => Promise<FormState>; today: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(action, null);
  const f = state?.fields ?? {};
  return (
    <form action={formAction} className="grid gap-3 rounded-md border border-line p-4" key={state?.success ?? "form"}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_150px_130px]">
        <Field label="Serviço realizado" htmlFor="m-title" error={f.title}><Input id="m-title" name="title" required placeholder="Troca de pasta térmica" /></Field>
        <Field label="Data" htmlFor="m-date" error={f.performed_at}><Input id="m-date" name="performed_at" type="date" defaultValue={today} required /></Field>
        <Field label="Custo (R$)" htmlFor="m-cost" optional error={f.cost}><Input id="m-cost" name="cost" inputMode="decimal" placeholder="0,00" /></Field>
      </div>
      <Field label="Detalhes" htmlFor="m-desc" optional><Textarea id="m-desc" name="description" rows={2} /></Field>
      <FormMessage state={state} />
      <div><SubmitButton size="sm">Registrar manutenção</SubmitButton></div>
    </form>
  );
}
