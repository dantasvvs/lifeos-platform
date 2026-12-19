"use client";
import { useActionState } from "react";
import { Checkbox, Field, FormMessage, Input } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateProfile, updateAISettings, addMemory, wipeAllData, type SState } from "./actions";

export function ProfileForm({ initial }: { initial: { full_name: string; occupation: string; alert_days_before: number } }) {
  const [state, action] = useActionState<SState, FormData>(updateProfile, null);
  const f = state?.fields ?? {};
  return (
    <form action={action} className="grid max-w-lg gap-4">
      <Field label="Nome" htmlFor="full_name" error={f.full_name}><Input id="full_name" name="full_name" defaultValue={initial.full_name} required /></Field>
      <Field label="Ocupação" htmlFor="occupation" optional hint="Ajuda a IA a contextualizar recomendações (ex.: designer, estudante de engenharia)."><Input id="occupation" name="occupation" defaultValue={initial.occupation} /></Field>
      <Field label="Antecedência dos alertas de garantia (dias)" htmlFor="alert_days_before" error={f.alert_days_before}><Input id="alert_days_before" name="alert_days_before" type="number" min={1} max={365} defaultValue={initial.alert_days_before} className="w-32" /></Field>
      <FormMessage state={state} />
      <div><SubmitButton>Salvar perfil</SubmitButton></div>
    </form>
  );
}

export function AISettingsForm({ initial }: { initial: Record<string, boolean> }) {
  const [state, action] = useActionState<SState, FormData>(updateAISettings, null);
  return (
    <form action={action} className="grid max-w-xl gap-1">
      <Checkbox name="ai_allow_devices" defaultChecked={initial.ai_allow_devices} label="Equipamentos e componentes" description="Especificações, valores, estado e manutenção." />
      <Checkbox name="ai_allow_documents" defaultChecked={initial.ai_allow_documents} label="Documentos e garantias" description="Metadados dos documentos e prazos de garantia. Também habilita a leitura de documentos enviados." />
      <Checkbox name="ai_allow_diagnostics" defaultChecked={initial.ai_allow_diagnostics} label="Diagnósticos" description="Histórico de problemas e resoluções." />
      <Checkbox name="ai_allow_purchases" defaultChecked={initial.ai_allow_purchases} label="Compras" description="Produtos em análise, lista de desejos e orçamentos." />
      <div className="my-2 border-t border-line" />
      <Checkbox name="ai_memory_enabled" defaultChecked={initial.ai_memory_enabled} label="Usar memórias" description="Inclui as memórias abaixo no contexto de cada conversa." />
      <div className="mt-3"><FormMessage state={state} /></div>
      <div className="mt-2"><SubmitButton>Salvar permissões</SubmitButton></div>
    </form>
  );
}

export function MemoryForm() {
  const [state, action] = useActionState<SState, FormData>(addMemory, null);
  return (
    <form action={action} key={state?.success ?? "m"} className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
      <Field label="Nova memória" htmlFor="content" error={state?.fields?.content}><Input id="content" name="content" maxLength={500} required placeholder="Trabalho com edição de vídeo e jogo em 1440p." /></Field>
      <SubmitButton>Adicionar</SubmitButton>
      <div className="sm:col-span-2"><FormMessage state={state?.error ? state : null} /></div>
    </form>
  );
}

export function WipeForm() {
  const [state, action] = useActionState<SState, FormData>(wipeAllData, null);
  return (
    <form action={action} className="grid max-w-md gap-3">
      <Field label="Digite APAGAR para confirmar" htmlFor="confirm"><Input id="confirm" name="confirm" autoComplete="off" /></Field>
      <FormMessage state={state} />
      <div><SubmitButton variant="danger" pendingLabel="Apagando…">Apagar todos os meus dados</SubmitButton></div>
    </form>
  );
}
