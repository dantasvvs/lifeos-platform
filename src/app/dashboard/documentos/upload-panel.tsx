"use client";
import { useActionState, useRef, useState } from "react";
import { FileUp, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { DOCUMENT_KINDS } from "@/lib/constants";
import { formatBytes } from "@/lib/utils";
import { uploadToStorage } from "@/components/app/upload";
import { createDocument, discardUpload, type DocState } from "./actions";

const ALLOWED = ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain"];

interface Extracted {
  title?: string | null; kind?: string | null; issued_at?: string | null; vendor?: string | null;
  amount?: number | null; product?: string | null; warranty_months?: number | null; notes?: string | null;
}

function addMonths(iso: string, months: number) {
  const d = new Date(`${iso}T12:00:00`);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export function UploadPanel({ userId, devices, defaultDevice }: { userId: string; devices: Array<{ id: string; name: string }>; defaultDevice?: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [path, setPath] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "uploading" | "ready" | "extracting">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<Extracted | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [warranty, setWarranty] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, action] = useActionState<DocState, FormData>(async (prev, fd) => {
    const r = await createDocument(prev, fd);
    if (r?.success) {
      setFile(null); setPath(null); setPhase("idle"); setExtracted(null); setWarranty(false); setErr(null);
      setFormKey((k) => k + 1);
    }
    return r;
  }, null);
  const f = state?.fields ?? {};


  async function onPick(picked: File | undefined) {
    setErr(null); setExtracted(null);
    if (!picked) return;
    if (!ALLOWED.includes(picked.type)) { setErr("Formato não suportado. Use PDF, PNG, JPG, WEBP ou TXT."); return; }
    if (picked.size > 10 * 1024 * 1024) { setErr("O arquivo precisa ter até 10 MB."); return; }
    if (path) await discardUpload(path);
    setFile(picked); setPhase("uploading");
    try {
      const p = await uploadToStorage("documents", userId, picked);
      setPath(p); setPhase("ready");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Falha no envio."); setFile(null); setPhase("idle");
    }
  }

  async function extract() {
    if (!path) return;
    setErr(null); setPhase("extracting");
    try {
      const res = await fetch("/api/documents/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path }) });
      const j = await res.json();
      if (!res.ok) { setErr(j.error ?? "Não foi possível ler o documento."); return; }
      setExtracted(j.data);
      if (j.data?.warranty_months && j.data?.issued_at) setWarranty(true);
      setFormKey((k) => k + 1);
    } catch {
      setErr("Falha de conexão ao ler o documento.");
    } finally {
      setPhase("ready");
    }
  }

  async function cancel() {
    if (path) await discardUpload(path);
    setFile(null); setPath(null); setPhase("idle"); setExtracted(null); setErr(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const startDefault = extracted?.issued_at ?? "";
  const endDefault = extracted?.issued_at && extracted?.warranty_months ? addMonths(extracted.issued_at, extracted.warranty_months) : "";

  return (
    <div className="rounded-md border border-ink-700 bg-ink-900 p-5">
      {!file ? (
        <label
          className="flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed border-ink-700 px-6 py-8 text-center hover:border-emerald-line"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onPick(e.dataTransfer.files?.[0]); }}
        >
          <FileUp className="size-5 text-fg-subtle" aria-hidden />
          <span className="text-sm text-fg">Enviar nota fiscal, comprovante, manual ou garantia</span>
          <span className="text-xs text-fg-subtle">PDF, imagem ou texto · até 10 MB · arraste ou clique</span>
          <input ref={inputRef} type="file" accept={ALLOWED.join(",")} className="sr-only" onChange={(e) => onPick(e.target.files?.[0])} />
        </label>
      ) : (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-md border border-line px-4 py-3">
          <Upload className="size-4 text-fg-subtle" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{file.name}</p>
            <p className="font-mono text-[11px] text-fg-subtle">{formatBytes(file.size)} · {phase === "uploading" ? "enviando…" : "enviado"}</p>
          </div>
          {(file.type.startsWith("image/") || file.type === "text/plain") && (
            <Button size="sm" onClick={extract} disabled={phase !== "ready"}>
              <Sparkles className="size-3.5" /> {phase === "extracting" ? "Lendo documento…" : "Preencher com IA"}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={cancel}>Cancelar</Button>
        </div>
      )}
      {err && <p role="alert" className="mt-3 text-[13px] text-danger">{err}</p>}

      {file && path && (
        <form action={action} key={formKey} className="grid gap-4">
          {extracted && (
            <p className="rounded-md border border-emerald-line bg-emerald-soft px-3 py-2 text-[13px] text-emerald">
              Campos preenchidos pela IA. Confira cada um antes de salvar — nada foi gravado ainda.
              {extracted.product ? ` Produto identificado: ${extracted.product}.` : ""}
            </p>
          )}
          <input type="hidden" name="storage_path" value={path} />
          <input type="hidden" name="mime_type" value={file.type} />
          <input type="hidden" name="size_bytes" value={file.size} />
          {extracted && <input type="hidden" name="extracted" value={JSON.stringify(extracted)} />}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título" htmlFor="title" error={f.title}><Input id="title" name="title" required defaultValue={extracted?.title ?? file.name.replace(/\.[^.]+$/, "")} /></Field>
            <Field label="Tipo" htmlFor="kind">
              <Select id="kind" name="kind" defaultValue={extracted?.kind ?? "invoice"}>
                {Object.entries(DOCUMENT_KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
            <Field label="Equipamento" htmlFor="device_id" optional>
              <Select id="device_id" name="device_id" defaultValue={defaultDevice ?? ""}>
                <option value="">Nenhum</option>
                {devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </Field>
            <Field label="Data de emissão / aquisição" htmlFor="issued_at" optional error={f.issued_at}><Input id="issued_at" name="issued_at" type="date" defaultValue={extracted?.issued_at ?? ""} /></Field>
            <Field label="Fornecedor / loja" htmlFor="vendor" optional><Input id="vendor" name="vendor" defaultValue={extracted?.vendor ?? ""} /></Field>
            <Field label="Valor (R$)" htmlFor="amount" optional error={f.amount}><Input id="amount" name="amount" inputMode="decimal" defaultValue={extracted?.amount != null ? String(extracted.amount).replace(".", ",") : ""} /></Field>
          </div>
          <Field label="Observações" htmlFor="notes" optional><Textarea id="notes" name="notes" rows={2} defaultValue={extracted?.notes ?? ""} /></Field>
          <div className="rounded-md border border-line px-4 py-2">
            <Checkbox name="create_warranty" label="Registrar garantia a partir deste documento" checked={warranty} onChange={(e) => setWarranty(e.target.checked)} />
            {warranty && (
              <div className="grid gap-3 pb-3 pt-1 sm:grid-cols-3">
                <Field label="Garantidor" htmlFor="w_provider"><Input id="w_provider" name="w_provider" defaultValue={extracted?.vendor ?? ""} placeholder="Fabricante ou loja" /></Field>
                <Field label="Início" htmlFor="w_starts_on"><Input id="w_starts_on" name="w_starts_on" type="date" defaultValue={startDefault} required /></Field>
                <Field label="Término" htmlFor="w_ends_on"><Input id="w_ends_on" name="w_ends_on" type="date" defaultValue={endDefault} required /></Field>
              </div>
            )}
          </div>
          <FormMessage state={state} />
          <div><SubmitButton>Salvar documento</SubmitButton></div>
        </form>
      )}
      {!file && state?.success && <div className="mt-3"><FormMessage state={state} /></div>}
    </div>
  );
}
