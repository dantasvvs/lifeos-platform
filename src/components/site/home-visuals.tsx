import type { ReactNode } from "react";
import { Check, Cpu, HardDrive, Lock, MemoryStick, Database, User, Users } from "lucide-react";

/*
  Small, static illustrations for the home page, built from the same tokens as
  the app. All values are sample data and the containers say so to screen readers.
*/

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6 rounded-md border border-line bg-ink-950/70 p-3.5" role="img" aria-label={label}>
      {children}
    </div>
  );
}

export function TechCenterVisual() {
  const parts = [
    { icon: Cpu, name: "Ryzen 5 5600", kind: "Processador" },
    { icon: MemoryStick, name: "32 GB DDR4", kind: "Memória" },
    { icon: HardDrive, name: "SSD NVMe 1 TB", kind: "Armazenamento" },
  ];
  return (
    <Frame label="Exemplo: desktop com três componentes cadastrados">
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <span className="text-sm font-medium">Desktop</span>
        <span className="font-mono text-xs text-fg-subtle">3 componentes</span>
      </div>
      <ul className="mt-2.5 space-y-2">
        {parts.map(({ icon: Icon, name, kind }) => (
          <li key={name} className="flex items-center gap-2.5 text-sm">
            <span className="grid size-7 place-items-center rounded-sm border border-line bg-ink-900"><Icon className="size-3.5 text-fg-muted" /></span>
            <span className="text-fg">{name}</span>
            <span className="ml-auto text-xs text-fg-subtle">{kind}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function SmartBuyVisual() {
  const items = [
    { name: "Opção A", price: "R$ 2.190", pct: 88, fits: true },
    { name: "Opção B", price: "R$ 2.740", pct: 100, fits: false },
  ];
  return (
    <Frame label="Exemplo: duas opções comparadas com um orçamento de R$ 2.500">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-fg-subtle">Orçamento</span>
        <span className="font-mono text-fg">R$ 2.500</span>
      </div>
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.name}>
            <div className="flex items-center justify-between text-sm">
              <span>{i.name}</span>
              <span className={`font-mono text-xs ${i.fits ? "text-emerald" : "text-amber"}`}>{i.price}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-800">
              <div className={`h-full rounded-full ${i.fits ? "bg-emerald" : "bg-amber"}`} style={{ width: `${i.pct}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function TechFixVisual() {
  const steps = [
    { t: "Verificar temperatura da CPU", done: true },
    { t: "Testar com outra fonte de energia", done: true },
    { t: "Atualizar o driver de vídeo", done: false },
  ];
  return (
    <Frame label="Exemplo: diagnóstico com duas etapas concluídas e uma pendente">
      <ol className="space-y-2.5">
        {steps.map((s, i) => (
          <li key={s.t} className="flex items-center gap-2.5 text-sm">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${s.done ? "border-emerald-line bg-emerald-soft" : "border-ink-600"}`}>
              {s.done ? <Check className="size-3 text-emerald" /> : <span className="font-mono text-2xs text-fg-subtle">{i + 1}</span>}
            </span>
            <span className={s.done ? "text-fg-subtle line-through decoration-ink-600" : "text-fg"}>{s.t}</span>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

export function ProtectVisual() {
  return (
    <Frame label="Exemplo: garantia do notebook vencendo em 18 dias">
      <div className="flex items-center justify-between text-sm">
        <span>Garantia do notebook</span>
        <span className="font-mono text-xs text-amber">18 dias</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-800">
        <div className="h-full w-[95%] rounded-full bg-amber" />
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-fg-subtle">
        <span className="rounded-xs border border-line px-1.5 py-0.5 font-mono">nota-fiscal.pdf</span>
        <span>vinculada ao equipamento</span>
      </div>
    </Frame>
  );
}

function AccountRows({ dim }: { dim?: boolean }) {
  return (
    <ul className="mt-3 space-y-1.5">
      {["Equipamentos", "Documentos", "Garantias"].map((r) => (
        <li key={r} className={`flex items-center gap-2 rounded-sm border border-line px-2.5 py-1.5 text-xs ${dim ? "text-fg-faint" : "bg-ink-900 text-fg-muted"}`}>
          <Database className={`size-3 ${dim ? "text-fg-faint" : "text-emerald"}`} />{r}
        </li>
      ))}
    </ul>
  )
}

/** Two accounts separated by database access rules. */
export function IsolationVisual() {
  return (
    <div
      className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-3 rounded-lg border border-line bg-ink-950 p-4 sm:gap-5 sm:p-6"
      role="img"
      aria-label="Ilustração: sua conta e outra conta separadas pelas regras de acesso do banco de dados"
    >
      <div>
        <div className="flex items-center gap-2 text-sm font-medium"><User className="size-4 text-emerald" />Sua conta</div>
        <AccountRows />
      </div>
      <div className="flex flex-col items-center">
        <div className="w-px flex-1 bg-emerald-line" />
        <span className="my-2 grid size-9 place-items-center rounded-full border border-emerald-line bg-emerald-soft"><Lock className="size-4 text-emerald" /></span>
        <span className="max-w-[5.5rem] text-center font-mono text-2xs uppercase tracking-wider text-fg-subtle">Regras de acesso</span>
        <div className="mt-2 w-px flex-1 bg-emerald-line" />
      </div>
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-fg-subtle"><Users className="size-4" />Outra conta</div>
        <AccountRows dim />
      </div>
    </div>
  );
}
