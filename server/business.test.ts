import { describe, expect, it } from "vitest";
import { calculateNetContribution, containsRestrictedHealthData } from "./business";

describe("clinic business safeguards", () => {
  it("calculates net contribution after all recorded deductions", () => {
    expect(calculateNetContribution({ grossCents: 75000, platformFeeCents: 2250, taxCents: 4000, deliveryCostCents: 12000, refundCents: 0 })).toBe(56750);
  });

  it("flags obvious health-data terms before a public lead is persisted", () => {
    expect(containsRestrictedHealthData("We need help with appointment reminders")).toBe(false);
    expect(containsRestrictedHealthData("Our patient diagnosis workflow is slow")).toBe(true);
    expect(containsRestrictedHealthData("Please include DOB details")).toBe(true);
  });
});
