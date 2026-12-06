import { z } from "zod";
import { num } from "@/lib/validate";

// shortcut: binary floats rounded to cents at the end; fine for estimates, use a decimal library if this ever issues invoices.
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const BIG = 1e15;

// ---------- Percentage ----------

export const percentInput = z.object({ a: num("First value", { min: -BIG, max: BIG }), b: num("Second value", { min: -BIG, max: BIG }) });

export const percentOf = (pct: number, of: number) => (pct / 100) * of;

export function whatPercent(part: number, whole: number) {
  return whole === 0 ? null : (part / whole) * 100;
}

export function percentChange(from: number, to: number) {
  return from === 0 ? null : ((to - from) / Math.abs(from)) * 100;
}

// ---------- Discount ----------

export const discountInput = z.object({
  price: num("Original price", { min: 0, max: BIG }),
  discount: num("Discount", { min: 0, max: 100 }),
  tax: num("Sales tax", { min: 0, max: 100 }),
});

export function discount(v: z.output<typeof discountInput>) {
  const savings = round2(v.price * (v.discount / 100));
  const salePrice = round2(v.price - savings);
  const taxAmount = round2(salePrice * (v.tax / 100));
  return { savings, salePrice, taxAmount, total: round2(salePrice + taxAmount) };
}

// ---------- Profit margin ----------

export const marginInput = z.object({ cost: num("Cost", { min: 0, max: BIG }), revenue: num("Selling price", { min: 0, max: BIG }) });

export function margin(v: z.output<typeof marginInput>) {
  const profit = round2(v.revenue - v.cost);
  return {
    profit,
    marginPct: v.revenue === 0 ? null : ((v.revenue - v.cost) / v.revenue) * 100,
    markupPct: v.cost === 0 ? null : ((v.revenue - v.cost) / v.cost) * 100,
  };
}

/** Selling price that gives a target margin on a cost. */
export function priceForMargin(cost: number, marginPct: number) {
  return marginPct >= 100 ? null : round2(cost / (1 - marginPct / 100));
}

// ---------- Compound interest ----------

export const compoundInput = z.object({
  principal: num("Starting amount", { min: 0, max: 1e12 }),
  rate: num("Interest rate", { min: -100, max: 100 }),
  years: num("Years", { gt: 0, max: 100 }),
  frequency: z.coerce.number().pipe(z.union([z.literal(1), z.literal(2), z.literal(4), z.literal(12), z.literal(365)])),
  monthly: num("Monthly contribution", { min: 0, max: 1e9 }),
});

/**
 * Month-by-month balance: interest compounds `frequency` times a year and a
 * contribution is added at the end of each month.
 */
export function compound(v: z.output<typeof compoundInput>) {
  const months = Math.round(v.years * 12);
  const monthlyRate = Math.pow(1 + v.rate / 100 / v.frequency, v.frequency / 12) - 1;
  let balance = v.principal;
  const yearly: { year: number; balance: number; contributions: number; interest: number }[] = [];
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + monthlyRate) + v.monthly;
    if (m % 12 === 0 || m === months) {
      const contributions = v.principal + v.monthly * m;
      yearly.push({ year: Math.ceil(m / 12), balance: round2(balance), contributions: round2(contributions), interest: round2(balance - contributions) });
    }
  }
  const contributions = v.principal + v.monthly * months;
  return { balance: round2(balance), contributions: round2(contributions), interest: round2(balance - contributions), yearly };
}

// ---------- Loan payment ----------

export const loanInput = z.object({
  principal: num("Loan amount", { gt: 0, max: 1e12 }),
  rate: num("Interest rate", { min: 0, max: 100 }),
  years: num("Loan term", { gt: 0, max: 50 }),
});

export function loanPayment(v: z.output<typeof loanInput>) {
  const n = Math.round(v.years * 12);
  if (n < 1) return null;
  const r = v.rate / 100 / 12;
  const payment = r === 0 ? v.principal / n : (v.principal * r) / (1 - Math.pow(1 + r, -n));
  const total = payment * n;
  return { payments: n, payment: round2(payment), totalPaid: round2(total), totalInterest: round2(total - v.principal) };
}
