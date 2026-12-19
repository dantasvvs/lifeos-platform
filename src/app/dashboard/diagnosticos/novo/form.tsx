"use client";
import { useActionState } from "react";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { DIAGNOSTIC_CATEGORIES } from "@/lib/constants";
import { createDiagnostic, type DState } from "../actions";

export function NewDiagnosticForm({ devices }: { devices: Array<{ id: string; name: string }> }) {
  const [state, action] = useActionState<DState, FormData>(createDiagnostic, null);
  const f = state?.fields ?? {};
  return (
    <form action={action} className="grid max-w-2xl gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Categoria" htmlFor="category">
          <Select id="category" name="category" defaultValue="computer">
            {Object.entries(DIAGNOSTIC_CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Equipamento afetado" htmlFor="device_id" optional hint="Ajuda a IA a considerar as especificações.">
          <Select id="device_id" name="device_id" defaultValue="">
            <option value="">Não se aplica</option>
            {devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Resumo do problema" htmlFor="title" error={f.title}><Input id="title" name="title" required placeholder="Wi-Fi cai várias vezes por dia" /></Field>
      <Field label="O que está acontecendo" htmlFor="description" error={f.description} hint="Quando começou, com que frequência, mensagens de erro, o que você já tentou.">
        <Textarea id="description" name="description" rows={6} required />
      </Field>
      <FormMessage state={state} />
      <div><SubmitButton pendingLabel="Analisando o problema…">Iniciar diagnóstico</SubmitButton></div>
    </form>
  );
}
