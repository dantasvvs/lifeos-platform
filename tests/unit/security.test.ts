import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

describe("safeNext (open-redirect guard)", async () => {
  const { safeNext } = await import("@/lib/origin");
  it("allows same-site paths", () => {
    expect(safeNext("/dashboard/dispositivos")).toBe("/dashboard/dispositivos");
  });
  it("rejects external or protocol-relative targets", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", null, undefined]) {
      expect(safeNext(bad as string)).toBe("/dashboard");
    }
  });
});

describe("parseJsonObject", async () => {
  const { parseJsonObject } = await import("@/lib/ai/provider");
  it("parses fenced and embedded JSON", () => {
    expect(parseJsonObject('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(parseJsonObject('Resposta: {"ok": true} fim')).toEqual({ ok: true });
  });
  it("returns null on garbage", () => {
    expect(parseJsonObject("nada aqui")).toBeNull();
    expect(parseJsonObject(null)).toBeNull();
  });
});

describe("validation", async () => {
  const { deviceSchema, signupSchema } = await import("@/lib/validation");
  it("parses pt-BR money and rejects bad parent ids", () => {
    const ok = deviceSchema.parse({ name: "PC", category: "computer", purchase_price: "5.200,00" });
    expect(ok.purchase_price).toBe(5200);
    expect(deviceSchema.safeParse({ name: "PC", category: "computer", parent_id: "1; drop table" }).success).toBe(false);
    expect(deviceSchema.safeParse({ name: "", category: "computer" }).success).toBe(false);
    expect(deviceSchema.safeParse({ name: "PC", category: "spaceship" }).success).toBe(false);
  });
  it("requires accepting the terms on signup", () => {
    expect(signupSchema.safeParse({ email: "a@b.co", password: "x".repeat(10), name: "A" }).success).toBe(false);
  });
});
