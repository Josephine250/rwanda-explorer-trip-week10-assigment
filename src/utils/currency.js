export const RWF_PER_USD = 1350;

/**
 * Formats an amount stored in Rwandan Francs (RWF) into RWF or USD using
 * a fixed demo exchange rate (1 USD = 1,350 RWF).
 * @param {number} amountRwf
 * @param {"RWF" | "USD"} currency
 * @returns {string}
 */
export function formatCurrency(amountRwf, currency = "RWF") {
  const numeric = Number.isFinite(Number(amountRwf)) ? Number(amountRwf) : 0;

  if (currency === "USD") {
    const usd = numeric / RWF_PER_USD;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(usd);
  }

  const rounded = Math.round(numeric);
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return rounded < 0 ? `-RWF ${formatted}` : `RWF ${formatted}`;
}
