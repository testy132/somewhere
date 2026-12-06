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

// ---------- Recurring deposit: monthly deposits at the start of each month, compounded quarterly ----------

export const rdInput = z.object({ monthly: num("Monthly deposit", { gt: 0, max: 1e9 }), rate, years });

export function rd(v: z.output<typeof rdInput>) {
  // A deposit at the start of a month earns one month more than SIP's end-of-month one: scale by (1 + i).
  const g = 1 + (Math.pow(1 + v.rate / 100 / 4, 4 / 12) - 1);
  const r = compound({ principal: 0, rate: v.rate, years: v.years, frequency: 4, monthly: v.monthly });
  const yearly = r.yearly.map((y) => ({ ...y, balance: round2(y.balance * g), interest: round2(y.balance * g - y.invested) }));
  const balance = round2(r.balance * g);
  return { balance, invested: r.invested, interest: round2(balance - r.invested), yearly };
}

// ---------- Simple interest ----------

export const simpleInput = z.object({ principal: num("Principal", { gt: 0, max: 1e12 }), rate, years });

export function simpleInterest(v: z.output<typeof simpleInput>) {
  const yearly: YearRow[] = [];
  for (let y = 1; y <= Math.ceil(v.years); y++) {
    const t = Math.min(y, v.years);
    const interest = (v.principal * v.rate * t) / 100;
    yearly.push({ year: y, invested: v.principal, interest: round2(interest), balance: round2(v.principal + interest) });
  }
  const interest = round2((v.principal * v.rate * v.years) / 100);
  return { balance: round2(v.principal + interest), invested: v.principal, interest, yearly };
}

// ---------- CAGR ----------

export const cagrInput = z.object({ start: num("Starting value", { gt: 0, max: 1e12 }), end: num("Ending value", { min: 0, max: 1e12 }), years });

/** Compound annual growth rate, in percent. */
export const cagr = (v: z.output<typeof cagrInput>) => (Math.pow(v.end / v.start, 1 / v.years) - 1) * 100;

// ---------- Inflation ----------

export const inflationInput = z.object({ amount: num("Amount today", { gt: 0, max: 1e12 }), rate: num("Inflation rate", { min: 0, max: 50 }), years });

export function inflation(v: z.output<typeof inflationInput>) {
  const f = (t: number) => Math.pow(1 + v.rate / 100, t);
  const yearly: YearRow[] = [];
  for (let y = 1; y <= Math.ceil(v.years); y++) {
    const cost = v.amount * f(Math.min(y, v.years));
    yearly.push({ year: y, invested: v.amount, interest: round2(cost - v.amount), balance: round2(cost) });
  }
  return { futureCost: round2(v.amount * f(v.years)), buyingPower: round2(v.amount / f(v.years)), yearly };
}

// ---------- SWP: monthly withdrawals from a corpus that keeps growing ----------

export const swpInput = z.object({ corpus: num("Total investment", { gt: 0, max: 1e12 }), withdrawal: num("Monthly withdrawal", { gt: 0, max: 1e10 }), rate, years });

export function swp(v: z.output<typeof swpInput>) {
  const i = v.rate / 100 / 12;
  const months = Math.round(v.years * 12);
  let balance = v.corpus;
  let withdrawn = 0;
  let lasted = months;
  const yearly: YearRow[] = [];
  for (let m = 1; m <= months; m++) {
    balance *= 1 + i;
    const w = Math.min(v.withdrawal, balance);
    balance -= w;
    withdrawn += w;
    if (balance <= 0 && lasted === months && m < months) lasted = m;
    if (m % 12 === 0 || m === months) yearly.push({ year: Math.ceil(m / 12), invested: round2(withdrawn), interest: round2(balance + withdrawn - v.corpus), balance: round2(balance) });
  }
  // A plan that runs dry on exactly the last month still lasted the full term.
  return { balance: round2(balance), withdrawn: round2(withdrawn), returns: round2(balance + withdrawn - v.corpus), monthsLasted: balance > 0 ? months : lasted, yearly };
}

// ---------- Goal: monthly SIP needed to reach a target ----------

export const goalInput = z.object({ target: num("Target amount", { gt: 0, max: 1e12 }), rate, years });

export function goalSip(v: z.output<typeof goalInput>) {
  const i = v.rate / 100 / 12;
  const n = Math.round(v.years * 12);
  const monthly = i === 0 ? v.target / n : (v.target * i) / (Math.pow(1 + i, n) - 1);
  return { monthly: round2(monthly), invested: round2(monthly * n), returns: round2(v.target - monthly * n) };
}

// ---------- GST / VAT / sales tax ----------

export const taxInput = z.object({ amount: num("Amount", { gt: 0, max: 1e12 }), rate: num("Tax rate", { min: 0, max: 100 }), mode: z.enum(["add", "remove"]) });

export function salesTax(v: z.output<typeof taxInput>) {
  const net = v.mode === "add" ? v.amount : v.amount / (1 + v.rate / 100);
  const tax = v.mode === "add" ? (v.amount * v.rate) / 100 : v.amount - net;
  return { net: round2(net), tax: round2(tax), gross: round2(net + tax) };
}
