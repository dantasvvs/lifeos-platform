import { describe, expect, it } from "vitest";
import { compareProducts, parseNumber } from "@/lib/compare";

describe("parseNumber", () => {
  it("extracts the first number", () => {
    expect(parseNumber("12 GB")).toBe(12);
    expect(parseNumber("2,5 GHz")).toBe(2.5);
    expect(parseNumber("sem número")).toBeNull();
    expect(parseNumber(null)).toBeNull();
  });
});

describe("compareProducts", () => {
  const a = { id: "a", name: "A", price: 2100, specs: { VRAM: "8 GB", Consumo: "115 W" } };
  const b = { id: "b", name: "B", price: 2600, specs: { vram: "12 GB", Consumo: "170 W", Cor: "Preta" } };

  it("unifies spec keys case-insensitively and picks direction", () => {
    const { rows } = compareProducts([a, b]);
    const vram = rows.find((r) => r.key === "VRAM")!;
    const power = rows.find((r) => r.key === "Consumo")!;
    expect(vram.values).toEqual(["8 GB", "12 GB"]);
    expect(vram.direction).toBe("higher");
    expect(vram.best).toEqual([1]);
    expect(power.direction).toBe("lower");
    expect(power.best).toEqual([0]);
    const color = rows.find((r) => r.key === "Cor")!;
    expect(color.direction).toBeNull();
    expect(color.values).toEqual([null, "Preta"]);
  });

  it("flags cheapest and budget fit", () => {
    const { summary, cheapestPrice } = compareProducts([a, b], 2500);
    expect(cheapestPrice).toBe(2100);
    expect(summary.map((s) => s.cheapest)).toEqual([true, false]);
    expect(summary.map((s) => s.withinBudget)).toEqual([true, false]);
    expect(summary.map((s) => s.wins)).toEqual([1, 1]);
  });

  it("does not invent a winner when values tie or prices are missing", () => {
    const { rows, summary, cheapestPrice } = compareProducts([
      { id: "x", name: "X", price: null, specs: { RAM: "16 GB" } },
      { id: "y", name: "Y", price: null, specs: { RAM: "16 GB" } },
    ]);
    expect(rows[0].best).toEqual([]);
    expect(cheapestPrice).toBeNull();
    expect(summary.every((s) => s.valueIndex === null && s.withinBudget === null)).toBe(true);
  });
});
