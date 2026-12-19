"use client";
import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, GitCompareArrows } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, Select, Textarea } from "@/components/ui/form";
import { SubmitButton } from "@/components/ui/submit-button";
import { DEVICE_CATEGORIES, PRODUCT_STATUS } from "@/lib/constants";
import { createProduct, createBudget, type PState } from "./actions";

export function ProductForm({ devices }: { devices: Array<{ id: string; name: string }> }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<PState, FormData>(createProduct, null);
  const f = state?.fields ?? {};
  if (!open) return <Button variant="primary" onClick={() => setOpen(true)}><Plus className="size-4" /> Adicionar produto</Button>;
  return (
    <form action={action} key={state?.success ?? "p"} className="grid w-full gap-4 rounded-md border border-ink-700 bg-ink-900 p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Produto" htmlFor="p-name" error={f.name} className="sm:col-span-2"><Input id="p-name" name="name" required placeholder="Placa de vídeo RTX 4060 8GB" /></Field>
        <Field label="Categoria" htmlFor="p-cat">
          <Select id="p-cat" name="category" defaultValue="gpu">{Object.entries(DEVICE_CATEGORIES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        </Field>
        <Field label="Marca" htmlFor="p-brand" optional><Input id="p-brand" name="brand" /></Field>
        <Field label="Preço (R$)" htmlFor="p-price" optional error={f.price} hint="Valor que você encontrou."><Input id="p-price" name="price" inputMode="decimal" placeholder="0,00" /></Field>
        <Field label="Consultado em" htmlFor="p-date" optional><Input id="p-date" name="price_checked_at" type="date" /></Field>
        <Field label="Loja" htmlFor="p-store" optional><Input id="p-store" name="store" /></Field>
        <Field label="Link" htmlFor="p-url" optional error={f.url}><Input id="p-url" name="url" type="url" placeholder="https://" /></Field>
        <Field label="Situação" htmlFor="p-status">
          <Select id="p-status" name="status" defaultValue="considering">{Object.entries(PRODUCT_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        </Field>
        <Field label="Para qual equipamento" htmlFor="p-target" optional hint="Usado na análise de compatibilidade.">
          <Select id="p-target" name="target_device_id" defaultValue="">
            <option value="">Nenhum</option>
            {devices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
        </Field>
        <Field label="Prioridade" htmlFor="p-prio">
          <Select id="p-prio" name="priority" defaultValue="2"><option value="1">Alta</option><option value="2">Média</option><option value="3">Baixa</option></Select>
        </Field>
      </div>
      <Field label="Especificações" htmlFor="p-specs" optional hint="Uma por linha: “característica: valor”. Use os mesmos nomes entre produtos para compará-los.">
        <Textarea id="p-specs" name="specs" rows={4} className="font-mono text-[13px]" placeholder={"VRAM: 8 GB\nConsumo: 115 W\nInterface: PCIe 4.0 x8"} />
      </Field>
      <Field label="Notas" htmlFor="p-notes" optional><Textarea id="p-notes" name="notes" rows={2} /></Field>
      <FormMessage state={state} />
      <div className="flex gap-2"><SubmitButton>Salvar produto</SubmitButton><Button variant="ghost" onClick={() => setOpen(false)}>Fechar</Button></div>
    </form>
  );
}

export function BudgetForm() {
  const [state, action] = useActionState<PState, FormData>(createBudget, null);
  return (
    <form action={action} key={state?.success ?? "b"} className="grid gap-2 sm:grid-cols-[1fr_130px_auto] sm:items-end">
      <Field label="Orçamento" htmlFor="b-name"><Input id="b-name" name="name" required placeholder="Upgrade do desktop" /></Field>
      <Field label="Valor (R$)" htmlFor="b-amount" error={state?.fields?.amount}><Input id="b-amount" name="amount" inputMode="decimal" required /></Field>
      <SubmitButton size="md">Salvar</SubmitButton>
      <div className="sm:col-span-3"><FormMessage state={state} /></div>
    </form>
  );
}

export function CompareSelector({ products }: { products: Array<{ id: string; name: string }> }) {
  const [sel, setSel] = useState<string[]>([]);
  const router = useRouter();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Escolha de 2 a 4 produtos</legend>
        {products.map((p) => {
          const on = sel.includes(p.id);
          return (
            <label key={p.id} className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs ${on ? "border-emerald-line bg-emerald-soft text-emerald" : "border-ink-700 text-fg-muted hover:text-fg"}`}>
              <input type="checkbox" className="sr-only" checked={on} onChange={() => setSel((s) => (on ? s.filter((x) => x !== p.id) : s.length < 4 ? [...s, p.id] : s))} />
              {p.name}
            </label>
          );
        })}
      </fieldset>
      <Button size="sm" disabled={sel.length < 2} onClick={() => router.push(`/dashboard/compras/comparar?ids=${sel.join(",")}`)}>
        <GitCompareArrows className="size-3.5" /> Comparar {sel.length ? `(${sel.length})` : ""}
      </Button>
    </div>
  );
}
