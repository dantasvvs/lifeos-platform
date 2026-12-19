import { describe, expect, it } from "vitest";
import { daysUntil, warrantyState, parseSpecs, specsToText, formatBytes, formatMoney } from "@/lib/utils";

const today = new Date(2026, 11, 19); // 19 Dec 2026, local time

describe("daysUntil / warrantyState", () => {
  it("counts whole days from today", () => {
    expect(daysUntil("2026-12-19", today)).toBe(0);
    expect(daysUntil("2027-01-05", today)).toBe(17);
    expect(daysUntil("2026-12-01", today)).toBe(-18);
  });
  it("classifies warranties by threshold", () => {
    expect(warrantyState("2026-12-18", 30, today)).toBe("expired");
    expect(warrantyState("2027-01-05", 30, today)).toBe("expiring");
    expect(warrantyState("2027-06-01", 30, today)).toBe("active");
    expect(warrantyState("2027-01-05", 10, today)).toBe("active");
  });
});

describe("parseSpecs", () => {
  it("parses key: value lines and ignores noise", () => {
    expect(parseSpecs("Processador: Ryzen 5 5600\n\nlinha sem separador\nMemória : 32 GB DDR4\n: vazio")).toEqual({
      Processador: "Ryzen 5 5600",
      Memória: "32 GB DDR4",
    });
  });
  it("keeps colons inside values", () => {
    expect(parseSpecs("Proporção: 16:9")).toEqual({ Proporção: "16:9" });
  });
  it("round-trips through specsToText", () => {
    const specs = { VRAM: "12 GB", Consumo: "170 W" };
    expect(parseSpecs(specsToText(specs))).toEqual(specs);
  });
  it("caps the number of entries", () => {
    const text = Array.from({ length: 60 }, (_, i) => `k${i}: v`).join("\n");
    expect(Object.keys(parseSpecs(text))).toHaveLength(40);
  });
});

describe("formatters", () => {
  it("formats bytes", () => {
    expect(formatBytes(124)).toBe("124 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(null)).toBe("—");
  });
  it("formats BRL", () => {
    expect(formatMoney(5200).replace(/\s/g, " ")).toBe("R$ 5.200,00");
  });
});
