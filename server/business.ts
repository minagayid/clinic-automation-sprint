export const leadStatuses = ["new", "contacted", "booked", "paid", "delivered", "closed"] as const;
export type LeadStatus = (typeof leadStatuses)[number];

export const offerTiers = ["workflow_diagnostic", "automation_sprint", "retainer"] as const;
export type OfferTier = (typeof offerTiers)[number];

const restrictedHealthPatterns = [
  /\bpatient\b/i,
  /\bdate of birth\b/i,
  /\bdob\b/i,
  /\bmedical record\b/i,
  /\bmrn\b/i,
  /\bdiagnosis\b/i,
  /\bprescription\b/i,
  /\bhealth insurance\b/i,
  /\bclinical note\b/i,
];

export function containsRestrictedHealthData(value: string): boolean {
  return restrictedHealthPatterns.some(pattern => pattern.test(value));
}

export function calculateNetContribution(input: {
  grossCents: number;
  platformFeeCents: number;
  taxCents: number;
  deliveryCostCents: number;
  refundCents: number;
}): number {
  return (
    input.grossCents -
    input.platformFeeCents -
    input.taxCents -
    input.deliveryCostCents -
    input.refundCents
  );
}

export function formatTier(tier: OfferTier): string {
  return {
    workflow_diagnostic: "Workflow Diagnostic",
    automation_sprint: "Automation Sprint",
    retainer: "Retainer",
  }[tier];
}
