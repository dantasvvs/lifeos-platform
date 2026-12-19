import { Cpu, Monitor, Smartphone, Laptop, ShieldCheck, Wrench, Sparkles, Boxes } from "lucide-react";
import { Badge, StatusDot } from "@/components/ui/misc";
import { LogoMark } from "@/components/brand/logo";

/** Static rendering of the real dashboard building blocks, with clearly labeled sample data. */
export function ProductPreview() {
  const rows = [
    { icon: Laptop, name: "Notebook de trabalho", meta: "Dell · Latitude 5440", tag: <Badge tone="emerald">Garantia 214 d</Badge> },
    { icon: Cpu, name: "Desktop", meta: "Ryzen 5 5600 · RTX 3060 · 32 GB", tag: <Badge tone="amber">Garantia 18 d</Badge> },
    { icon: Smartphone, name: "Smartphone", meta: "Samsung · Galaxy S23", tag: <Badge>Sem garantia</Badge> },
    { icon: Monitor, name: "Monitor 27\"", meta: "LG · 27GP850", tag: <Badge tone="emerald">Garantia 1 a</Badge> },
  ];
  const nav = [
    [Boxes, "Tech Center", true], [Sparkles, "LIFEOS AI", false], [Wrench, "Tech Fix", false], [ShieldCheck, "Protect", false],
  ] as const;
  return (
    <div className="relative overflow-hidden rounded-lg border border-ink-700 bg-ink-900 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]" aria-label="Demonstração da interface do LIFEOS com dados de exemplo" role="img">
      <div className="flex h-9 items-center justify-between border-b border-line px-3">
        <div className="flex gap-1.5"><span className="size-2.5 rounded-full bg-ink-700" /><span className="size-2.5 rounded-full bg-ink-700" /><span className="size-2.5 rounded-full bg-ink-700" /></div>
        <span className="font-mono text-[10.5px] text-fg-faint">lifeos / dashboard / dispositivos</span>
        <span className="label text-[9.5px]">dados de exemplo</span>
      </div>
      <div className="grid grid-cols-1 text-left xl:grid-cols-[148px_1fr]">
        <aside className="hidden border-r border-line p-3 xl:block">
          <div className="mb-4 flex items-center gap-2 px-1"><LogoMark className="size-4" /><span className="font-mono text-[10px] tracking-[0.18em]">LIFEOS</span></div>
          <ul className="space-y-0.5">
            {nav.map(([Icon, label, active]) => (
              <li key={label} className={`flex items-center gap-2 rounded-sm px-2 py-1.5 text-[11.5px] ${active ? "bg-ink-800 text-fg" : "text-fg-subtle"}`}>
                <Icon className="size-3.5" strokeWidth={1.6} />{label}
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0 p-4">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-[13px] font-semibold">Dispositivos</p>
              <p className="text-[11px] text-fg-subtle">4 equipamentos · R$ 18.430 investidos</p>
            </div>
            <span className="rounded-sm bg-emerald px-2 py-1 text-[10.5px] font-medium text-ink-950">Cadastrar</span>
          </div>
          <ul className="divide-y divide-line rounded-md border border-line">
            {rows.map((r) => (
              <li key={r.name} className="flex items-center gap-3 px-3 py-2.5">
                <span className="grid size-7 place-items-center rounded-sm border border-ink-700 text-fg-subtle"><r.icon className="size-3.5" strokeWidth={1.6} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] text-fg">{r.name}</p>
                  <p className="truncate font-mono text-[10.5px] text-fg-subtle">{r.meta}</p>
                </div>
                {r.tag}
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-md border border-line bg-ink-950/60 p-3">
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] text-fg-subtle"><StatusDot tone="emerald" /> LIFEOS AI · consultou 2 equipamentos</p>
            <p className="text-[11.5px] leading-relaxed text-fg-muted">
              A fonte do desktop não está cadastrada. Antes de indicar uma placa nova, preciso da potência dela — o restante dos componentes é compatível com PCIe 4.0.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
