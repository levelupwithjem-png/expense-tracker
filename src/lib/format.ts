import { parseISODate } from "./dates";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const currencyCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatCurrency(cents: number): string {
  return currency.format(cents / 100);
}

export function formatCurrencyCompact(cents: number): string {
  return cents < 100_000 ? formatCurrency(cents).replace(/\.00$/, "") : currencyCompact.format(cents / 100);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }): string {
  const d = parseISODate(iso);
  return d ? d.toLocaleDateString("en-US", opts) : iso;
}

export function formatMonth(key: string, long = false): string {
  const d = parseISODate(`${key}-01`);
  return d ? d.toLocaleDateString("en-US", { month: long ? "long" : "short", year: long ? "numeric" : undefined }) : key;
}

/** Parse a user-entered amount like "1,234.56" or "$12" into cents. Returns null if invalid. */
export function parseAmountToCents(raw: string): number | null {
  const cleaned = raw.trim().replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{0,2})?$|^\.\d{1,2}$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  return Number(whole || "0") * 100 + Number(frac.padEnd(2, "0"));
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function formatPercent(n: number): string {
  return `${Math.abs(n) >= 10 ? Math.round(n) : n.toFixed(1)}%`;
}
