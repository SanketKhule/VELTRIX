export function formatMinor(amountMinor: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}

/** Converts a decimal amount string into integer minor units. */
export function parseAmountToMinor(value: string): number | null {
  const normalised = value.trim().replace(/,/g, "");
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(normalised)) return null;
  const [major, minor = ""] = normalised.split(".");
  const amount = Number(major) * 100 + Number(minor.padEnd(2, "0"));
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

export function referenceNumber(prefix: string, id: string): string {
  return `${prefix}-${id.slice(0, 8).toUpperCase()}`;
}

export function formatDate(value: Date | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(value);
}
