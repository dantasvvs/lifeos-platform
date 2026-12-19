"use client";
import { useActionState, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { DEVICE_CATEGORIES, DEVICE_CONDITION, DEVICE_STATUS, COMPONENT_CATEGORIES } from "@/lib/constants";
import { uploadToStorage } from "@/components/app/upload";
import type { FormState } from "./actions";

export interface DeviceFormValues {
  name?: string; category?: string; brand?: string | null; model?: string | null; specsText?: string;
  notes?: string | null; purchase_date?: string | null; purchase_price?: number | null; status?: string;
  condition?: string | null; parent_id?: string | null;
}

const SPEC_HINTS: Record<string, string> = {
  computer: "Processador: Ryzen 5 5600\nPlaca de vídeo: RTX 3060 12GB\nMemória: 32 GB DDR4\nFonte: 650 W",
  notebook: "Processador: Intel Core i5-1335U\nMemória: 16 GB\nArmazenamento: SSD 512 GB\nTela: 14\" 1920x1080",
  smartphone: "Armazenamento: 256 GB\nMemória: 8 GB\nSistema: Android 15",
  gpu: "VRAM: 12 GB\nInterface: PCIe 4.0 x16\nConsumo: 170 W",
  cpu: "Soquete: AM4\nNúcleos: 6\nThreads: 12",
  ram: "Capacidade: 16 GB\nTipo: DDR4\nFrequência: 3200 MHz",
  monitor: "Tamanho: 27\"\nResolução: 2560x1440\nTaxa: 165 Hz",
};

export function DeviceForm({
  action, userId, initial, parents, submitLabel = "Salvar equipamento", onCancel,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  userId: string;
  initial?: DeviceFormValues;
  parents: Array<{ id: string; name: string }>;
  submitLabel?: string;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, null);
  const [category, setCategory] = useState(initial?.category ?? "computer");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const f = state?.fields ?? {};
  const isComponent = COMPONENT_CATEGORIES.includes(category as never) || category === "peripheral" || category === "monitor";

  async function submit(fd: FormData) {
    setUploadError(null);
    const file = fileRef.current?.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { setUploadError("A imagem precisa ter até 5 MB."); return; }
      setUploading(true);
      try {
        fd.set("image_path", await uploadToStorage("device-images", userId, file));
      } catch (e) {
        setUploadError(e instanceof Error ? e.message : "Falha no envio da imagem.");
        setUploading(false);
        return;
      }
      setUploading(false);
    }
    fd.delete("image");
    formAction(fd);
  }

  const busy = pending || uploading;

  return (
    <form action={submit} className="grid gap-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" htmlFor="name" error={f.name} hint="Como você chama este item. Ex.: “Notebook do trabalho”.">
          <Input id="name" name="name" defaultValue={initial?.name} required maxLength={120} aria-invalid={!!f.name} />
        </Field>
        <Field label="Categoria" htmlFor="category" error={f.category}>
          <Select id="category" name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(DEVICE_CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Marca" htmlFor="brand" optional error={f.brand}><Input id="brand" name="brand" defaultValue={initial?.brand ?? ""} maxLength={80} /></Field>
        <Field label="Modelo" htmlFor="model" optional error={f.model}><Input id="model" name="model" defaultValue={initial?.model ?? ""} maxLength={120} /></Field>
        <Field label="Data de compra" htmlFor="purchase_date" optional error={f.purchase_date}>
          <Input id="purchase_date" name="purchase_date" type="date" defaultValue={initial?.purchase_date ?? ""} />
        </Field>
        <Field label="Valor pago (R$)" htmlFor="purchase_price" optional error={f.purchase_price}>
          <Input id="purchase_price" name="purchase_price" inputMode="decimal" placeholder="0,00" defaultValue={initial?.purchase_price != null ? String(initial.purchase_price).replace(".", ",") : ""} />
        </Field>
        <Field label="Situação" htmlFor="status">
          <Select id="status" name="status" defaultValue={initial?.status ?? "active"}>
            {Object.entries(DEVICE_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Estado de conservação" htmlFor="condition" optional>
          <Select id="condition" name="condition" defaultValue={initial?.condition ?? ""}>
            <option value="">Não informado</option>
            {Object.entries(DEVICE_CONDITION).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Select>
        </Field>
        {isComponent && parents.length > 0 && (
          <Field label="Instalado em" htmlFor="parent_id" optional hint="Vincule o componente ao equipamento onde ele está." className="sm:col-span-2">
            <Select id="parent_id" name="parent_id" defaultValue={initial?.parent_id ?? ""}>
              <option value="">Nenhum (avulso)</option>
              {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </Field>
        )}
      </div>
      <Field label="Especificações" htmlFor="specs" optional hint="Uma por linha, no formato “característica: valor”." error={f.specs}>
        <Textarea id="specs" name="specs" rows={5} className="font-mono text-[13px]" defaultValue={initial?.specsText ?? ""} placeholder={SPEC_HINTS[category] ?? "Característica: valor"} />
      </Field>
      <Field label="Observações" htmlFor="notes" optional error={f.notes}>
        <Textarea id="notes" name="notes" rows={3} defaultValue={initial?.notes ?? ""} maxLength={4000} />
      </Field>
      <div className="grid gap-1.5">
        <span className="text-[13px] font-medium text-fg-muted">Imagem <span className="label normal-case tracking-normal">opcional · até 5 MB</span></span>
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-ink-700 px-4 py-3 text-sm text-fg-muted hover:border-ink-600">
          <ImagePlus className="size-4 text-fg-subtle" aria-hidden />
          <span>{fileName ?? "Escolher imagem (PNG, JPG ou WEBP)"}</span>
          <input ref={fileRef} name="image" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)} />
        </label>
        {uploadError && <p className="text-xs text-danger">{uploadError}</p>}
      </div>
      <FormMessage state={state} />
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={busy} aria-busy={busy}>
          {uploading ? "Enviando imagem…" : pending ? "Salvando…" : submitLabel}
        </Button>
        {onCancel && <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancelar</Button>}
      </div>
    </form>
  );
}
