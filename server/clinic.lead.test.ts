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
