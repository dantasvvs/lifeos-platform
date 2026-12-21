import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Boxes } from "lucide-react";
import { requireUser } from "@/lib/supabase/server";
import { PageHeader, EmptyState, Badge, ListSkeleton } from "@/components/ui/misc";
import { CategoryTile } from "@/components/app/category-icon";
import { DEVICE_CATEGORIES, DEVICE_STATUS, COMPONENT_CATEGORIES } from "@/lib/constants";
import { formatMoney, warrantyState, daysUntil, cn } from "@/lib/utils";
import { NewDevicePanel } from "./new-device-panel";

export const metadata: Metadata = { title: "Tech Center" };

type SP = Promise<Record<string, string | string[] | undefined>>;

async function DeviceList({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const { supabase, user } = await requireUser();
  const cat = typeof sp.categoria === "string" && sp.categoria in DEVICE_CATEGORIES ? sp.categoria : null;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";

  const { data: all } = await supabase
    .from("devices")
    .select("id,name,category,brand,model,purchase_price,currency,status,parent_id,warranties(ends_on)")
    .order("created_at", { ascending: false });
  const devices = all ?? [];
  const parents = devices.filter((d) => !COMPONENT_CATEGORIES.includes(d.category as never)).map((d) => ({ id: d.id, name: d.name }));

  const filtered = devices.filter((d) => {
    if (cat && d.category !== cat) return false;
    if (q) {
      const hay = `${d.name} ${d.brand ?? ""} ${d.model ?? ""}`.toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });
  const total = devices.reduce((s, d) => s + Number(d.purchase_price ?? 0), 0);
  const present = Array.from(new Set(devices.map((d) => d.category)));
  const childCount = new Map<string, number>();
  devices.forEach((d) => d.parent_id && childCount.set(d.parent_id, (childCount.get(d.parent_id) ?? 0) + 1));
  const nameById = new Map(devices.map((d) => [d.id, d.name]));

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <NewDevicePanel userId={user.id} parents={parents} startOpen={sp.novo === "1"} />
        {devices.length > 0 && (
          <p className="font-mono text-xs text-fg-subtle">{devices.length} itens · {formatMoney(total)} investidos</p>
        )}
      </div>
      {sp.excluido === "1" && <p role="status" className="mb-6 text-sm text-fg-muted">Equipamento excluído.</p>}

      {devices.length === 0 ? (
        <EmptyState icon={Boxes} say="Use o botão acima para cadastrar o primeiro. Leva menos de um minuto." title="Nenhum equipamento cadastrado" description="Comece pelo item que você mais usa — o notebook do trabalho ou o celular. Componentes podem ser vinculados depois." sample={["Notebook de trabalho · Dell Latitude 5440", "Desktop · Ryzen 5 5600 · 32 GB", "Smartphone · Galaxy S23"]} />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <form className="mr-2" role="search">
              <label htmlFor="q" className="sr-only">Filtrar equipamentos</label>
              <input id="q" name="q" defaultValue={q} placeholder="Filtrar por nome, marca ou modelo" className="h-8 w-64 rounded-sm border border-ink-700 bg-ink-900 px-3 text-sm placeholder:text-fg-faint focus:border-emerald focus:outline-none" />
              {cat && <input type="hidden" name="categoria" value={cat} />}
            </form>
            <Link href={q ? `?q=${encodeURIComponent(q)}` : "?"} className={cn("rounded-sm border px-2.5 py-1 text-xs", !cat ? "border-emerald-line bg-emerald-soft text-emerald" : "border-ink-700 text-fg-muted hover:text-fg")}>Todos</Link>
            {present.map((c) => (
              <Link key={c} href={`?categoria=${c}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={cn("rounded-sm border px-2.5 py-1 text-xs", cat === c ? "border-emerald-line bg-emerald-soft text-emerald" : "border-ink-700 text-fg-muted hover:text-fg")}>
                {DEVICE_CATEGORIES[c as keyof typeof DEVICE_CATEGORIES]}
              </Link>
            ))}
          </div>
          {filtered.length === 0 ? (
            <p className="rounded-md border border-line px-4 py-8 text-center text-sm text-fg-subtle">Nenhum item corresponde ao filtro.</p>
          ) : (
            <ul className="divide-y divide-line rounded-md border border-line">
              {filtered.map((d) => {
                const ends = (d.warranties as { ends_on: string }[] | null)?.map((w) => w.ends_on).sort().reverse()[0];
                const ws = ends ? warrantyState(ends) : null;
                const kids = childCount.get(d.id) ?? 0;
                return (
                  <li key={d.id}>
                    <Link href={`/dashboard/dispositivos/${d.id}`} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-ink-900">
                      <CategoryTile category={d.category} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-fg">{d.name}</p>
                        <p className="truncate font-mono text-xs text-fg-subtle">
                          {[DEVICE_CATEGORIES[d.category as keyof typeof DEVICE_CATEGORIES], d.brand, d.model].filter(Boolean).join(" · ")}
                          {d.parent_id && nameById.get(d.parent_id) ? ` · em ${nameById.get(d.parent_id)}` : ""}
                          {kids > 0 ? ` · ${kids} componente${kids > 1 ? "s" : ""}` : ""}
                        </p>
                      </div>
                      <div className="hidden items-center gap-2 sm:flex">
                        {d.status !== "active" && <Badge>{DEVICE_STATUS[d.status as keyof typeof DEVICE_STATUS]}</Badge>}
                        {ws === "active" && <Badge tone="emerald">Garantia</Badge>}
                        {ws === "expiring" && <Badge tone="amber">Garantia {daysUntil(ends!)} d</Badge>}
                        {ws === "expired" && <Badge>Garantia vencida</Badge>}
                      </div>
                      <span className="w-24 text-right font-mono text-sm text-fg-muted">{d.purchase_price != null ? formatMoney(d.purchase_price, d.currency) : "—"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </>
  );
}

export default function DispositivosPage(props: PageProps<"/dashboard/dispositivos">) {
  return (
    <>
      <PageHeader
        title="Tech Center"
        description="Inventário dos seus equipamentos e componentes, com garantias, documentos e manutenção."
        crumbs={[{ label: "Painel", href: "/dashboard" }, { label: "Tech Center" }]}
      />
      <Suspense fallback={<ListSkeleton />}><DeviceList searchParams={props.searchParams} /></Suspense>
    </>
  );
}
