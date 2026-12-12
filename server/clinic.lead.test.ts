import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const { createLead, notifyOwner } = vi.hoisted(() => ({ createLead: vi.fn(), notifyOwner: vi.fn() }));

vi.mock("./db", () => ({ createLead }));
vi.mock("./_core/notification", () => ({ notifyOwner }));

import { appRouter } from "./routers";

const publicContext = { user: null } as unknown as TrpcContext;

describe("public lead submission", () => {
  beforeEach(() => {
    createLead.mockReset().mockResolvedValue({ businessName: "Harbor Clinic" });
    notifyOwner.mockReset().mockResolvedValue(true);
  });

  it("persists only the allowed operational lead fields and notifies the owner fallback", async () => {
    const caller = appRouter.createCaller(publicContext);
    const result = await caller.clinic.leads.submit({
      businessName: "Harbor Clinic",
      contactEmail: "owner@harbor.example",
      phone: "+1 555 0100",
      bottleneck: "Appointment requests require repeated manual follow-up.",
    });

    expect(createLead).toHaveBeenCalledWith({
      businessName: "Harbor Clinic",
      contactEmail: "owner@harbor.example",
      phone: "+1 555 0100",
      bottleneck: "Appointment requests require repeated manual follow-up.",
    });
    expect(notifyOwner).toHaveBeenCalledOnce();
    expect(result).toEqual({ lead: { businessName: "Harbor Clinic" }, notified: true });
  });

  it("rejects an operational description containing restricted health-data terms before persistence", async () => {
    const caller = appRouter.createCaller(publicContext);
    await expect(caller.clinic.leads.submit({
      businessName: "Harbor Clinic",
      contactEmail: "owner@harbor.example",
      phone: "+1 555 0100",
      bottleneck: "Our patient diagnosis workflow is slow.",
    })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(createLead).not.toHaveBeenCalled();
    expect(notifyOwner).not.toHaveBeenCalled();
  });
});

describe("inquiry delivery reliability", () => {
  const input = {
    businessName: "Example Clinic",
    contactEmail: "manager@example.com",
    phone: "+1 555 0100",
    bottleneck: "Repeated appointment scheduling work.",
  };
  beforeEach(() => {
    createLead.mockReset().mockResolvedValue({ businessName: input.businessName });
    notifyOwner.mockReset().mockResolvedValue(true);
  });

  it("keeps ten saved submissions successful when notification fails", async () => {
    const caller = appRouter.createCaller(publicContext);
    notifyOwner.mockRejectedValue(new Error("not configured"));
    for (let i = 0; i < 10; i++) {
      const result = await caller.clinic.leads.submit({ ...input, businessName: "Example Clinic " + i });
      expect(result.notified).toBe(false);
    }
    expect(createLead).toHaveBeenCalledTimes(10);
    expect(new Set(createLead.mock.calls.map(([record]) => record.businessName)).size).toBe(10);
  });

  it("keeps contact details and free text out of notifications", async () => {
    await appRouter.createCaller(publicContext).clinic.leads.submit(input);
    expect(notifyOwner).toHaveBeenCalledOnce();
    for (const value of Object.values(input)) {
      expect(JSON.stringify(notifyOwner.mock.calls)).not.toContain(value);
    }
  });

  it("does not signal a successful save when persistence failed", async () => {
    createLead.mockRejectedValueOnce(new Error("database unavailable"));
    await expect(appRouter.createCaller(publicContext).clinic.leads.submit(input)).rejects.toThrow();
    expect(notifyOwner).not.toHaveBeenCalled();
  });
});
