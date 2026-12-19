/**
 * Deterministic product comparison over user-entered data.
 * No external prices: everything comes from the products the user registered.
 */
export interface ComparableProduct {
  id: string;
  name: string;
  price: number | null;
  specs: Record<string, string>;
}

export interface SpecRow {
  key: string;
  values: Array<string | null>;
  numeric: Array<number | null>;
  best: number[]; // indexes of the best products for this row
  direction: "higher" | "lower" | null;
}

const LOWER_IS_BETTER = /(pre[cç]o|consumo|tdp|watts?\b|peso|ru[ií]do|lat[eê]ncia|tempo de resposta|price|weight|noise|power draw)/i;

export function parseNumber(v: string | null | undefined): number | null {
  if (!v) return null;
  const m = v.replace(/\s/g, "").match(/-?\d+(?:[.,]\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function compareProducts(products: ComparableProduct[], budget: number | null = null) {
  const keyOrder: string[] = [];
  const canonical = new Map<string, string>();
  for (const p of products) {
    for (const k of Object.keys(p.specs)) {
      const norm = k.trim().toLowerCase();
      if (!canonical.has(norm)) { canonical.set(norm, k.trim()); keyOrder.push(norm); }
    }
  }

  const rows: SpecRow[] = keyOrder.map((norm) => {
    const values = products.map((p) => {
      const entry = Object.entries(p.specs).find(([k]) => k.trim().toLowerCase() === norm);
      return entry ? entry[1] : null;
    });
    const numeric = values.map(parseNumber);
    const present = numeric.filter((n): n is number => n !== null);
    let best: number[] = [];
    let direction: SpecRow["direction"] = null;
    if (present.length >= 2 && new Set(present).size > 1) {
      direction = LOWER_IS_BETTER.test(norm) ? "lower" : "higher";
      const target = direction === "lower" ? Math.min(...present) : Math.max(...present);
      best = numeric.flatMap((n, i) => (n === target ? [i] : []));
    }
    return { key: canonical.get(norm)!, values, numeric, best, direction };
  });

  const prices = products.map((p) => p.price);
  const knownPrices = prices.filter((p): p is number => p !== null);
  const cheapest = knownPrices.length >= 2 ? Math.min(...knownPrices) : null;

  const wins = products.map((_, i) => rows.filter((r) => r.best.includes(i)).length);
  const comparable = rows.filter((r) => r.direction !== null).length;

  const summary = products.map((p, i) => ({
    id: p.id,
    wins: wins[i],
    comparable,
    cheapest: cheapest !== null && p.price === cheapest,
    withinBudget: budget === null || p.price === null ? null : p.price <= budget,
    // Specs advantages per R$ 1.000 — only when price is known and there are comparable rows.
    valueIndex: p.price && p.price > 0 && comparable > 0 ? Math.round((wins[i] / (p.price / 1000)) * 100) / 100 : null,
  }));

  return { rows, summary, cheapestPrice: cheapest };
}
