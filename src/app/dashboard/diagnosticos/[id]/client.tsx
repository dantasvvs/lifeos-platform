"use client";
import { useActionState, useRef, useTransition, useState } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import type { DState } from "../actions";

export function ReplyForm({ action, aiReady }: { action: (prev: DState, fd: FormData) => Promise<DState>; aiReady: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState<DState, FormData>(async (prev, fd) => {
    const r = await action(prev, fd);
    if (r?.success) formRef.current?.reset();
    return r;
  }, null);
  return (
    <form ref={formRef} action={formAction} className="grid gap-3">
      {!aiReady && <input type="hidden" name="use_ai" value="off" />}
      <Field label="Resultado da etapa ou nova informação" htmlFor="content" error={state?.fields?.content}>
        <Textarea id="content" name="content" rows={3} required placeholder="Ex.: reiniciei o roteador e a conexão voltou, mas caiu de novo depois de 20 minutos." />
      </Field>
      {state?.notice && <FormMessage state={{ error: state.notice }} />}
      <div><SubmitButton pendingLabel={aiReady ? "Analisando…" : "Salvando…"}>{aiReady ? "Enviar e obter próxima etapa" : "Registrar no histórico"}</SubmitButton></div>
    </form>
  );
}

export function RetryButton({ action }: { action: () => Promise<DState> }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm" disabled={pending} onClick={() => start(async () => { const r = await action(); setMsg(r?.notice ?? null); })}>
        <RotateCw className={pending ? "size-3.5 animate-spin" : "size-3.5"} /> {pending ? "Consultando…" : "Pedir próxima etapa à IA"}
      </Button>
      {msg && <span role="alert" className="text-xs text-danger">{msg}</span>}
    </div>
  );
}
