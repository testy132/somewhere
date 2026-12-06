import { z } from "zod";
import { num } from "@/lib/validate";

// shortcut: binary floats rounded to cents at the end; fine for estimates, use a decimal library if this ever issues invoices.
const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const rate = num("Interest rate", { min: 0, max: 50 });
const years = num("Time period", { gt: 0, max: 50 });

// ---------- Growth: SIP and lump sum share one month-by-month engine ----------

export type Frequency = 1 | 2 | 4 | 12 | 365;
const frequency = z.coerce.number().pipe(z.union([z.literal(1), z.literal(2), z.literal(4), z.literal(12), z.literal(365)]));

export const sipInput = z.object({ monthly: num("Monthly investment", { gt: 0, max: 1e9 }), rate, years });
export const lumpsumInput = z.object({ principal: num("Investment", { gt: 0, max: 1e12 }), rate, years, frequency });

export type YearRow = { year: number; invested: number; interest: number; balance: number };

/**
 * Month-by-month balance: interest compounds `frequency` times a year and a
 * contribution is added at the end of each month.
 */
export function compound(v: { principal: number; rate: number; years: number; frequency: Frequency; monthly: number }) {
  const months = Math.round(v.years * 12);
  const monthlyRate = Math.pow(1 + v.rate / 100 / v.frequency, v.frequency / 12) - 1;
  let balance = v.principal;
  const yearly: YearRow[] = [];
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + monthlyRate) + v.monthly;
    if (m % 12 === 0 || m === months) {
      const invested = v.principal + v.monthly * m;
      yearly.push({ year: Math.ceil(m / 12), invested: round2(invested), interest: round2(balance - invested), balance: round2(balance) });
    }
  }
  const invested = v.principal + v.monthly * months;
  return { balance: round2(balance), invested: round2(invested), interest: round2(balance - invested), yearly };
}

export const sip = (v: z.output<typeof sipInput>) => compound({ ...v, principal: 0, frequency: 12 });
export const lumpsum = (v: z.output<typeof lumpsumInput>) => compound({ ...v, monthly: 0 });

// ---------- Loan EMI ----------

export const loanInput = z.object({ principal: num("Loan amount", { gt: 0, max: 1e12 }), rate, years });

export type LoanRow = { year: number; principal: number; interest: number; balance: number };

export function loanPayment(v: z.output<typeof loanInput>) {
  const n = Math.round(v.years * 12);
  if (n < 1) return null;
  const r = v.rate / 100 / 12;
  const payment = r === 0 ? v.principal / n : (v.principal * r) / (1 - Math.pow(1 + r, -n));
  let balance = v.principal;
  let yp = 0;
  let yi = 0;
  const yearly: LoanRow[] = [];
  for (let m = 1; m <= n; m++) {
    const interest = balance * r;
    yi += interest;
    yp += payment - interest;
    balance -= payment - interest;
    if (m % 12 === 0 || m === n) {
      yearly.push({ year: Math.ceil(m / 12), principal: round2(yp), interest: round2(yi), balance: round2(Math.max(balance, 0)) });
      yp = yi = 0;
    }
  }
  const total = payment * n;
  return { payments: n, payment: round2(payment), totalPaid: round2(total), totalInterest: round2(total - v.principal), yearly };
}
