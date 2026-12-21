import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FileText } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, EmptyState, Badge, ListSkeleton, Section } from "@/components/ui/misc";
import { ConfirmButton } from "@/components/app/confirm-button";
import { DOCUMENT_KINDS } from "@/lib/constants";
import { formatDate, formatMoney, formatBytes, cn } from "@/lib/utils";
import { UploadPanel } from "./upload-panel";
import { deleteDocument } from "./actions";

export const metadata: Metadata = { title: "Documentos" };

async function Docs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const kind = typeof sp.tipo === "string" && sp.tipo in DOCUMENT_KINDS ? sp.tipo : null;
  const device = typeof sp.dispositivo === "string" && /^[0-9a-f-]{36}$/i.test(sp.dispositivo) ? sp.dispositivo : null;

  const [{ data: devices }, { data: docs }] = await Promise.all([
    supabase.from("devices").select("id,name").order("name"),
    supabase.from("documents").select("id,title,kind,issued_at,vendor,amount,size_bytes,mime_type,device_id,extracted,devices(name)").order("created_at", { ascending: false }),
  ]);
  const list = (docs ?? []).filter((d) => {
    if (kind && d.kind !== kind) return false;
    if (device && d.device_id !== device) return false;
    if (q && !`${d.title} ${d.vendor ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  const totalBytes = (docs ?? []).reduce((s, d) => s + Number(d.size_bytes ?? 0), 0);

  return (
    <>
      <Section title="Novo documento"><UploadPanel userId={user.id} devices={devices ?? []} defaultDevice={device ?? undefined} /></Section>
      <Section title={(docs?.length ?? 0) === 0 ? "Arquivo" : `Arquivo · ${docs!.length} ${docs!.length === 1 ? "documento" : "documentos"} · ${formatBytes(totalBytes)}`}>
        {(docs ?? []).length === 0 ? (
          <EmptyState icon={FileText} say="Comece pela nota fiscal do equipamento mais caro, em Novo documento." sample={["nota-fiscal-notebook.pdf · Notebook de trabalho", "certificado-garantia-monitor.pdf · Monitor 27\""]} title="Nenhum documento salvo" description="Envie a nota fiscal de um equipamento. Se for uma foto, a IA pode preencher data, loja e valor para você revisar." />
        ) : (
          <>
            <form className="mb-4 flex flex-wrap gap-2" role="search">
              <label htmlFor="dq" className="sr-only">Pesquisar documentos</label>
              <input id="dq" name="q" defaultValue={q} placeholder="Pesquisar título ou fornecedor" className="h-8 w-60 rounded-sm border border-ink-700 bg-ink-900 px-3 text-sm placeholder:text-fg-faint focus:border-emerald focus:outline-none" />
              <label htmlFor="dt" className="sr-only">Tipo</label>
              <select id="dt" name="tipo" defaultValue={kind ?? ""} className="h-8 rounded-sm border border-ink-700 bg-ink-900 px-2 text-sm">
                <option value="">Todos os tipos</option>
                {Object.entries(DOCUMENT_KINDS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <label htmlFor="dd" className="sr-only">Equipamento</label>
              <select id="dd" name="dispositivo" defaultValue={device ?? ""} className="h-8 rounded-sm border border-ink-700 bg-ink-900 px-2 text-sm">
                <option value="">Todos os equipamentos</option>
                {(devices ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <button className="h-8 rounded-sm border border-ink-700 px-3 text-sm text-fg-muted hover:text-fg" type="submit">Filtrar</button>
              {(q || kind || device) && <Link href="/dashboard/documentos" className="self-center text-xs text-fg-subtle hover:text-fg">Limpar</Link>}
            </form>
            <ul data-stagger className="divide-y divide-line rounded-md border border-line">
              {list.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <FileText className="size-4 text-fg-subtle" strokeWidth={1.6} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <a href={`/api/documents/url?id=${d.id}`} target="_blank" rel="noopener" className="block truncate text-sm hover:underline">{d.title}</a>
                    <p className="truncate font-mono text-xs text-fg-subtle">
                      {[formatDate(d.issued_at), d.vendor, d.amount != null ? formatMoney(d.amount) : null, (d.devices as { name?: string } | null)?.name].filter((x) => x && x !== "—").join(" · ") || "Sem detalhes"}
                    </p>
                  </div>
                  <Badge>{DOCUMENT_KINDS[d.kind as keyof typeof DOCUMENT_KINDS]}</Badge>
                  {d.extracted ? <Badge tone="info">Lido por IA</Badge> : null}
                  <span className={cn("hidden font-mono text-xs text-fg-faint sm:inline")}>{formatBytes(d.size_bytes)}</span>
                  <ConfirmButton action={deleteDocument.bind(null, d.id)} label="Excluir" confirmLabel="Excluir arquivo" />
                </li>
              ))}
              {list.length === 0 && <li className="px-4 py-8 text-center text-sm text-fg-subtle">Nenhum documento corresponde ao filtro.</li>}
            </ul>
          </>
        )}
      </Section>
    </>
  );
}

export default function DocumentosPage(props: PageProps<"/dashboard/documentos">) {
  return (
    <>
      <PageHeader
        title="Documentos"
        description="Notas fiscais, comprovantes, manuais e certificados em armazenamento privado."
        crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Protect", href: "/dashboard/protect" }, { label: "Documentos" }]}
      />
      <Suspense fallback={<ListSkeleton />}><Docs searchParams={props.searchParams} /></Suspense>
    </>
  );
}
