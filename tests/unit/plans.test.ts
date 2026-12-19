import { describe, expect, it } from "vitest";
import { getPlan, isUnlimited, PLANS } from "@/lib/constants";

describe("getPlan", () => {
  it("returns the public plans by id", () => {
    expect(getPlan("pro")).toBe(PLANS.pro);
    expect(getPlan("business")).toBe(PLANS.business);
  });

  it("falls back to the free plan for missing or unknown ids", () => {
    expect(getPlan(null)).toBe(PLANS.free);
    expect(getPlan(undefined)).toBe(PLANS.free);
    expect(getPlan("enterprise")).toBe(PLANS.free);
  });

  it("gives the owner plan no limits and keeps it out of the public list", () => {
    const owner = getPlan("owner");
    expect(owner.name).toBe("Dono");
    expect(isUnlimited(owner.aiRequestsPerMonth)).toBe(true);
    expect(isUnlimited(owner.storageMb)).toBe(true);
    expect(isUnlimited(owner.devices)).toBe(true);
    expect(Object.keys(PLANS)).not.toContain("owner");
  });

  it("treats finite limits as limited", () => {
    expect(isUnlimited(PLANS.free.aiRequestsPerMonth)).toBe(false);
  });
});
