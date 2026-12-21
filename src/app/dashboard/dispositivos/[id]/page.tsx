import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FileText, Plus, Sparkles, Wrench } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, Section, KeyValue, Badge, PageSkeleton } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { CategoryIcon, CategoryTile } from "@/components/app/category-icon";
import { ConfirmButton } from "@/components/app/confirm-button";
import { DEVICE_CATEGORIES, DEVICE_STATUS, DEVICE_CONDITION, COMPONENT_CATEGORIES, WARRANTY_KINDS, DOCUMENT_KINDS } from "@/lib/constants";
import { formatMoney, formatDate, specsToText, warrantyState, daysUntil } from "@/lib/utils";
import { signedUrl } from "@/lib/storage";
import { updateDevice, deleteDevice, addMaintenance, deleteMaintenance } from "../actions";
import { EditDevice, MaintenanceForm } from "./client";

export const metadata: Metadata = { title: "Equipamento" };

async function DeviceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase, user } = await requireUser();

  const [{ data: device }, { data: components }, { data: warranties }, { data: documents }, { data: maintenance }, { data: allDevices }] = await Promise.all([
    supabase.from("devices").select("*").eq("id", id).maybeSingle(),
    supabase.from("devices").select("id,name,category,brand,model").eq("parent_id", id).order("category"),
    supabase.from("warranties").select("*").eq("device_id", id).order("ends_on", { ascending: false }),
    supabase.from("documents").select("id,title,kind,issued_at").eq("device_id", id).order("created_at", { ascending: false }),
    supabase.from("maintenance_logs").select("*").eq("device_id", id).order("performed_at", { ascending: false }),
    supabase.from("devices").select("id,name,category").neq("id", id),
  ]);
  if (!device) notFound();

  const parent = device.parent_id ? (allDevices ?? []).find((d) => d.id === device.parent_id) : null;
  const parents = (allDevices ?? []).filter((d) => !COMPONENT_CATEGORIES.includes(d.category as never)).map((d) => ({ id: d.id, name: d.name }));
  const image = await signedUrl(supabase, "device-images", device.image_path, 600);
  const specs = Object.entries((device.specs ?? {}) as Record<string, string>);
  const maintenanceTotal = (maintenance ?? []).reduce((s, m) => s + Number(m.cost ?? 0), 0);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        title={device.name}
        description={[DEVICE_CATEGORIES[device.category as keyof typeof DEVICE_CATEGORIES], device.brand, device.model].filter(Boolean).join(" · ")}
        crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Tech Center", href: "/dashboard/dispositivos" }, { label: device.name }]}
        actions={
          <>
            <ButtonLink href={`/dashboard/ai?pergunta=${encodeURIComponent(`Analise o meu equipamento "${device.name}" e sugira melhorias ou cuidados.`)}`} variant="ghost"><Sparkles className="size-3.5" /> Perguntar à IA</ButtonLink>
            <EditDevice
              action={updateDevice.bind(null, id)}
              userId={user.id}
              parents={parents}
              initial={{
                name: device.name, category: device.category, brand: device.brand, model: device.model,
                specsText: specsToText(device.specs), notes: device.notes, purchase_date: device.purchase_date,
                purchase_price: device.purchase_price, status: device.status, condition: device.condition, parent_id: device.parent_id,
              }}
            />
          </>
        }
      />

      <div className="grid gap-10 xl:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          <Section title="Resumo">
            <KeyValue items={[
              ["Situação", DEVICE_STATUS[device.status as keyof typeof DEVICE_STATUS]],
              ["Conservação", device.condition ? DEVICE_CONDITION[device.condition as keyof typeof DEVICE_CONDITION] : "—"],
              ["Data de compra", formatDate(device.purchase_date)],
              ["Valor pago", formatMoney(device.purchase_price, device.currency)],
              ["Instalado em", parent ? <Link className="underline underline-offset-2" href={`/dashboard/dispositivos/${parent.id}`}>{parent.name}</Link> : "—"],
              ["Manutenção acumulada", maintenanceTotal ? formatMoney(maintenanceTotal) : "—"],
            ]} />
          </Section>

          <Section title="Especificações">
            {specs.length === 0 ? (
              <p className="text-sm text-fg-subtle">Nenhuma especificação cadastrada. Use “Editar” para adicionar — a IA usa estes dados para recomendações.</p>
            ) : (
              <table className="w-full overflow-hidden rounded-md border border-line text-sm">
                <tbody className="divide-y divide-line">
                  {specs.map(([k, v]) => (
                    <tr key={k}><th scope="row" className="w-2/5 px-4 py-2 text-left font-normal text-fg-subtle">{k}</th><td className="px-4 py-2 font-mono text-fg">{v}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </Section>

          {(components?.length ?? 0) > 0 || !COMPONENT_CATEGORIES.includes(device.category as never) ? (
            <Section title="Componentes instalados" action={<ButtonLink href="/dashboard/dispositivos?novo=1" size="sm" variant="ghost"><Plus className="size-3.5" /> Adicionar</ButtonLink>}>
              {(components ?? []).length === 0 ? (
                <p className="text-sm text-fg-subtle">Nenhum componente vinculado. Ao cadastrar uma placa de vídeo, memória ou SSD, escolha “Instalado em: {device.name}”.</p>
              ) : (
                <ul className="divide-y divide-line rounded-md border border-line">
                  {components!.map((c) => (
                    <li key={c.id}>
                      <Link href={`/dashboard/dispositivos/${c.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-900">
                        <CategoryIcon category={c.category} className="size-4 text-fg-subtle" />
                        <span className="text-sm">{c.name}</span>
                        <span className="ml-auto font-mono text-xs text-fg-subtle">{[c.brand, c.model].filter(Boolean).join(" ") || DEVICE_CATEGORIES[c.category as keyof typeof DEVICE_CATEGORIES]}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          ) : null}

          <Section title="Histórico de manutenção">
            {(maintenance ?? []).length > 0 && (
              <ol className="mb-4 divide-y divide-line rounded-md border border-line">
                {maintenance!.map((m) => (
                  <li key={m.id} className="flex items-start gap-3 px-4 py-3">
                    <Wrench className="mt-0.5 size-4 text-fg-subtle" strokeWidth={1.6} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{m.title}</p>
                      <p className="font-mono text-xs text-fg-subtle">{formatDate(m.performed_at)}{m.cost != null ? ` · ${formatMoney(m.cost)}` : ""}</p>
                      {m.description && <p className="mt-1 text-sm text-fg-muted">{m.description}</p>}
                    </div>
                    <form action={deleteMaintenance.bind(null, m.id, id)}>
                      <button className="text-xs text-fg-subtle hover:text-danger" type="submit">Remover</button>
                    </form>
                  </li>
                ))}
              </ol>
            )}
            <MaintenanceForm action={addMaintenance.bind(null, id)} today={today} />
          </Section>

          {device.notes && (
            <Section title="Observações"><p className="whitespace-pre-wrap text-sm leading-relaxed text-fg-muted">{device.notes}</p></Section>
          )}
        </div>

        <aside className="space-y-8">
          <div className="overflow-hidden rounded-md border border-line bg-ink-900">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element -- signed, short-lived private URL
              <img src={image} alt={`Foto de ${device.name}`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            ) : (
              <div className="flex items-center gap-3 p-4">
                <CategoryTile category={device.category} />
                <p className="text-sm text-fg-subtle">Sem foto. Você pode adicionar uma em <span className="text-fg-muted">Editar</span>.</p>
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between"><h2 className="label">Garantias</h2><Link href={`/dashboard/garantias?dispositivo=${id}`} className="text-xs text-fg-muted hover:text-fg">Adicionar</Link></div>
            {(warranties ?? []).length === 0 ? <p className="text-sm text-fg-subtle">Nenhuma garantia registrada.</p> : (
              <ul className="space-y-2">
                {warranties!.map((w) => {
                  const s = warrantyState(w.ends_on);
                  const d = daysUntil(w.ends_on);
                  return (
                    <li key={w.id} className="rounded-md border border-line px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm">{w.provider}</span>
                        <Badge tone={s === "active" ? "emerald" : s === "expiring" ? "amber" : "neutral"}>{s === "expired" ? "Vencida" : `${d} d`}</Badge>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-fg-subtle">{WARRANTY_KINDS[w.kind as keyof typeof WARRANTY_KINDS]} · até {formatDate(w.ends_on)}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between"><h2 className="label">Documentos</h2><Link href={`/dashboard/documentos?dispositivo=${id}`} className="text-xs text-fg-muted hover:text-fg">Enviar</Link></div>
            {(documents ?? []).length === 0 ? <p className="text-sm text-fg-subtle">Nenhum documento vinculado.</p> : (
              <ul className="space-y-1">
                {documents!.map((d) => (
                  <li key={d.id} className="flex items-center gap-2 text-sm">
                    <FileText className="size-3.5 text-fg-subtle" aria-hidden />
                    <a href={`/api/documents/url?id=${d.id}`} target="_blank" rel="noopener" className="truncate hover:underline">{d.title}</a>
                    <span className="ml-auto shrink-0 font-mono text-xs text-fg-faint">{DOCUMENT_KINDS[d.kind as keyof typeof DOCUMENT_KINDS]}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-line pt-6">
            <ConfirmButton action={deleteDevice.bind(null, id)} label="Excluir equipamento" description="Componentes ficam avulsos." />
          </div>
        </aside>
      </div>
    </>
  );
}

export default function DevicePage(props: PageProps<"/dashboard/dispositivos/[id]">) {
  return <Suspense fallback={<PageSkeleton />}><DeviceDetail params={props.params} /></Suspense>;
}
