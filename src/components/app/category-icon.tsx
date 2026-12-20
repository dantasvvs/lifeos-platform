import {
  Monitor, Laptop, Smartphone, Tablet, Cpu, CircuitBoard, MemoryStick, HardDrive, Database, Plug, Mouse, Package, PcCase, Gpu,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  computer: PcCase, notebook: Laptop, smartphone: Smartphone, tablet: Tablet, monitor: Monitor, cpu: Cpu,
  gpu: Gpu, ram: MemoryStick, ssd: HardDrive, hdd: Database, motherboard: CircuitBoard, psu: Plug,
  peripheral: Mouse, other: Package,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = MAP[category] ?? Package;
  return <Icon className={className ?? "size-4"} strokeWidth={1.6} aria-hidden />;
}

export function CategoryTile({ category }: { category: string }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-ink-700 bg-ink-850 text-fg-muted">
      <CategoryIcon category={category} />
    </span>
  );
}
