export const SUPPORTED_CURRENCIES = ["LKR", "USD", "EUR", "GBP"] as const;

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export type Money = {
  amountMinor: number;
  currency: SupportedCurrency;
};

const ZERO_DECIMAL = new Set<string>();

export function minorUnitFactor(currency: SupportedCurrency) {
  return ZERO_DECIMAL.has(currency) ? 1 : 100;
}

export function toMinorUnits(major: number, currency: SupportedCurrency): number {
  if (!Number.isFinite(major)) {
    throw new Error("Amount must be a finite number.");
  }
  const factor = minorUnitFactor(currency);
  return Math.round(major * factor);
}

export function formatMinorUnits(amountMinor: number, currency: SupportedCurrency) {
  if (!Number.isInteger(amountMinor)) {
    throw new Error("Minor currency amounts must be integers.");
  }
  const factor = minorUnitFactor(currency);
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency,
    minimumFractionDigits: factor === 1 ? 0 : 2,
    maximumFractionDigits: factor === 1 ? 0 : 2,
  }).format(amountMinor / factor);
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error("Cannot add amounts in different currencies.");
  }
  return { amountMinor: a.amountMinor + b.amountMinor, currency: a.currency };
}
