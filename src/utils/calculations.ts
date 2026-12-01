import type { Claim, FodderStock } from '@/types';

/**
 * Deterministic integer-paise calculation for claim amounts.
 * Avoids floating-point rounding drift.
 */
export function calculateClaimTotalPaise(
  largeAnimalDays: number,
  calfDays: number,
  rateLargePaise: number,
  rateCalfPaise: number,
  adjustmentPaise = 0
): number {
  const large = Math.max(0, Math.trunc(largeAnimalDays)) * Math.max(0, Math.trunc(rateLargePaise));
  const calf = Math.max(0, Math.trunc(calfDays)) * Math.max(0, Math.trunc(rateCalfPaise));
  return Math.max(0, large + calf + Math.trunc(adjustmentPaise));
}

export function calculateDaysRemaining(stock: FodderStock): number | null {
  if (stock.dailyConsumptionEstKg <= 0) return null;
  return Math.max(0, Number((stock.availableKg / stock.dailyConsumptionEstKg).toFixed(1)));
}

export function summarizeClaimsPaise(claims: Claim[]) {
  return claims.reduce(
    (acc, c) => {
      acc.claimed += c.claimedAmountPaise;
      acc.verified += c.verifiedAmountPaise;
      acc.sanctioned += c.sanctionedAmountPaise;
      acc.paid += c.paidAmountPaise;
      return acc;
    },
    { claimed: 0, verified: 0, sanctioned: 0, paid: 0 }
  );
}
