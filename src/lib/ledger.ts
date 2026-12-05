/**
 * Pure Partner Revenue Ledger Calculator (Phase C6 / C3).
 * All monetary amounts are integer paise; share percentages are basis points (bps, 10000 = 100%).
 */
export type ShareBase =
  | "gross"
  | "net_of_fees_and_gst"
  | "net_of_fees_gst_and_ad_spend";

export interface LedgerCalcInput {
  grossPaise: number;
  gstBps: number; // e.g., 1800 for 18% GST inclusive
  gatewayFeePaise: number;
  refundPaise?: number;
  adSpendPaise?: number;
  shareBps: number; // e.g., 3000 for 30%
  shareBase: ShareBase;
}

export interface LedgerCalcResult {
  grossPaise: number;
  gstPaise: number;
  gatewayFeePaise: number;
  refundPaise: number;
  netPaise: number;
  baseAmountPaise: number;
  partnerSharePaise: number;
}

export function calculateLedgerEntry(input: LedgerCalcInput): LedgerCalcResult {
  const refundPaise = Math.max(0, Math.round(input.refundPaise ?? 0));
  const effectiveGross = Math.max(0, Math.round(input.grossPaise) - refundPaise);

  // Extract GST from tax-inclusive gross: gst = gross - round(gross / (1 + gstRate))
  const gstRate = Math.max(0, input.gstBps) / 10000;
  const gstPaise =
    gstRate > 0
      ? effectiveGross - Math.round(effectiveGross / (1 + gstRate))
      : 0;

  const gatewayFeePaise = Math.max(0, Math.round(input.gatewayFeePaise));
  const netPaise = Math.max(0, effectiveGross - gstPaise - gatewayFeePaise);

  let baseAmountPaise = netPaise;
  if (input.shareBase === "gross") {
    baseAmountPaise = effectiveGross;
  } else if (input.shareBase === "net_of_fees_gst_and_ad_spend") {
    baseAmountPaise = Math.max(0, netPaise - Math.max(0, Math.round(input.adSpendPaise ?? 0)));
  }

  const partnerSharePaise = Math.round(
    (baseAmountPaise * Math.max(0, Math.min(10000, input.shareBps))) / 10000
  );

  return {
    grossPaise: Math.round(input.grossPaise),
    gstPaise,
    gatewayFeePaise,
    refundPaise,
    netPaise,
    baseAmountPaise,
    partnerSharePaise,
  };
}
