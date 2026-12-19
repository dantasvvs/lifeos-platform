"use client";
import { useActionState } from "react";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { WARRANTY_KINDS } from "@/lib/constants";
import { createWarranty, createAlert, type WState } from "./actions";

export function WarrantyForm({ devices, documents, defaultDevice }: {
  devices: Array<{ id: string; name: string }>; documents: Array<{ id: string; title: string }>; defaultDevice?: string;
}) {
  const [state, action] = useActionState<WState, FormData>(createWarranty, null);
  const f = state?.fields ?? {};
  return (
    <form action={action} key={state?.success ?? "w"} className="grid gap-4 rounded-md border border-ink-700 bg-ink-900 p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Equipamento" htmlFor="device_id" optional>
          <Select id="device_id" name="device_id" defaultValue={defaultDevice ?? ""}>
            <option value="">Nenhum</option>
            {devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
        </Field>
        <Field label="Garantidor" htmlFor="provider" error={f.provider}><Input id="provider" name="provider" required placeholder="Ex.: Dell, Samsung, Loja X" /></Field>
        <Field label="Tipo" htmlFor="kind">
          <Select id="kind" name="kind" defaultValue="manufacturer">
            {Object.entries(WARRANTY_KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Documento comprobatório" htmlFor="document_id" optional>
          <Select id="document_id" name="document_id" defaultValue="">
            <option value="">Nenhum</option>
            {documents.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
          </Select>
        </Field>
        <Field label="Início" htmlFor="starts_on" error={f.starts_on}><Input id="starts_on" name="starts_on" type="date" required /></Field>
        <div className="grid grid-cols-[1fr_auto_100px] items-end gap-2">
          <Field label="Término" htmlFor="ends_on" error={f.ends_on}><Input id="ends_on" name="ends_on" type="date" /></Field>
          <span className="pb-2 text-xs text-fg-subtle">ou</span>
          <Field label="Meses" htmlFor="months"><Input id="months" name="months" type="number" min={1} max={240} placeholder="12" /></Field>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cobertura" htmlFor="coverage" optional><Textarea id="coverage" name="coverage" rows={2} placeholder="O que está coberto" /></Field>
        <Field label="Contato para acionar" htmlFor="contact" optional><Textarea id="contact" name="contact" rows={2} placeholder="Telefone, site ou protocolo" /></Field>
      </div>
      <FormMessage state={state} />
      <div><SubmitButton>Registrar garantia</SubmitButton></div>
    </form>
  );
}

export function AlertForm() {
  const [state, action] = useActionState<WState, FormData>(createAlert, null);
  return (
    <form action={action} key={state?.success ?? "a"} className="grid gap-3 rounded-md border border-line p-4 sm:grid-cols-[1fr_160px_auto] sm:items-end">
      <Field label="Lembrete" htmlFor="a-title" error={state?.fields?.title}><Input id="a-title" name="title" required placeholder="Renovar seguro do notebook" /></Field>
      <Field label="Data" htmlFor="a-due" optional><Input id="a-due" name="due_on" type="date" /></Field>
      <SubmitButton size="md">Criar alerta</SubmitButton>
      <div className="sm:col-span-3"><FormMessage state={state} /></div>
    </form>
  );
}
