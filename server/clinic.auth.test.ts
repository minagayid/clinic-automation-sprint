import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("clinic owner access", () => {
  it("rejects a non-owner before any lead list query can reach the database", async () => {
    const ctx = { user: { id: 2, openId: "non-owner", name: "Member", email: "member@example.com", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } } as unknown as TrpcContext;
    const caller = appRouter.createCaller(ctx);
    await expect(caller.clinic.leads.list()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
