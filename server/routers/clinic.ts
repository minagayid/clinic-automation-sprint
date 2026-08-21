import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { adminProcedure, publicProcedure, router } from "../_core/trpc";
import { notifyOwner } from "../_core/notification";
import {
  calculateNetContribution,
  containsRestrictedHealthData,
  leadStatuses,
  offerTiers,
} from "../business";
import * as db from "../db";

const leadInput = z.object({
  businessName: z.string().trim().min(2).max(160),
  contactEmail: z.string().trim().email().max(320),
  phone: z.string().trim().min(5).max(50),
  bottleneck: z.string().trim().min(12).max(800),
});

const transactionInput = z.object({
  leadId: z.number().int().positive(),
  tier: z.enum(offerTiers),
  grossCents: z.number().int().min(0),
  platformFeeCents: z.number().int().min(0),
  taxCents: z.number().int().min(0),
  deliveryCostCents: z.number().int().min(0),
  refundCents: z.number().int().min(0),
  paymentDate: z.number().int().positive(),
  notes: z.string().trim().max(800).optional(),
});

function enforceNoPatientData(value: string) {
  if (containsRestrictedHealthData(value)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Please remove patient, diagnosis, medical-record, or other health information. This form is for operational context only.",
    });
  }
}

export const clinicRouter = router({
  leads: router({
    create: adminProcedure.input(leadInput).mutation(async ({ input }) => {
      enforceNoPatientData(input.bottleneck);
      return db.createLead(input);
    }),
    submit: publicProcedure.input(leadInput).mutation(async ({ input }) => {
      enforceNoPatientData(input.bottleneck);
      const lead = await db.createLead(input);
      const notified = await notifyOwner({
        title: `New Clinic Automation Sprint lead: ${input.businessName}`,
        content: `Business: ${input.businessName}\nEmail: ${input.contactEmail}\nPhone: ${input.phone}\nOperational bottleneck: ${input.bottleneck}\n\nThis form does not accept patient data.`,
      });
      return { lead, notified };
    }),
    list: adminProcedure.query(() => db.listLeads()),
    update: adminProcedure.input(leadInput.extend({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      enforceNoPatientData(input.bottleneck);
      const { id, ...values } = input;
      return db.updateLead(id, values);
    }),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number().int().positive(), status: z.enum(leadStatuses) }))
      .mutation(({ input }) => db.updateLeadStatus(input.id, input.status)),
    remove: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => db.deleteLead(input.id)),
  }),
  transactions: router({
    list: adminProcedure.query(() => db.listTransactions()),
    create: adminProcedure.input(transactionInput).mutation(({ input }) =>
      db.createTransaction({ ...input, paymentDate: new Date(input.paymentDate) })
    ),
    update: adminProcedure
      .input(transactionInput.extend({ id: z.number().int().positive() }))
      .mutation(({ input }) => {
        const { id, ...values } = input;
        return db.updateTransaction(id, { ...values, paymentDate: new Date(values.paymentDate) });
      }),
    remove: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ input }) => db.deleteTransaction(input.id)),
  }),
  analytics: adminProcedure.query(async () => {
    const [leads, transactions] = await Promise.all([db.listLeads(), db.listTransactions()]);
    const financialRows = transactions as Array<{ grossCents: number; netContributionCents: number; leadId: number; paymentDate: Date }>;
    const totalGrossCents = financialRows.reduce((sum: number, row) => sum + row.grossCents, 0);
    const totalNetCents = financialRows.reduce((sum: number, row) => sum + row.netContributionCents, 0);
    const paidLeadIds = new Set(financialRows.filter((row) => row.grossCents > 0).map((row) => row.leadId));
    const conversionRate = leads.length ? Math.round((paidLeadIds.size / leads.length) * 1000) / 10 : 0;
    const trendMap = new Map<string, { month: string; grossCents: number; netCents: number }>();
    for (const row of financialRows) {
      const month = row.paymentDate.toISOString().slice(0, 7);
      const existing = trendMap.get(month) ?? { month, grossCents: 0, netCents: 0 };
      existing.grossCents += row.grossCents;
      existing.netCents += row.netContributionCents;
      trendMap.set(month, existing);
    }
    return {
      totalGrossCents,
      totalNetCents,
      conversionRate,
      leadCount: leads.length,
      paidLeadCount: paidLeadIds.size,
      monthlyTrend: Array.from(trendMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
    };
  }),
});
