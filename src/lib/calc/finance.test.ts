import { describe, expect, it } from "vitest";
import { validate } from "@/lib/validate";
import { compound, loanInput, loanPayment, lumpsum, lumpsumInput, sip, sipInput } from "./finance";

describe("lump sum", () => {
  it("matches the closed-form formula", () => {
    const r = lumpsum({ principal: 10_000, rate: 5, years: 10, frequency: 12 });
    expect(r.balance).toBeCloseTo(10_000 * Math.pow(1 + 0.05 / 12, 120), 2);
    expect(r.yearly).toHaveLength(10);
  });
  it("annual compounding gives exactly (1+r)^t", () => {
    expect(lumpsum({ principal: 1000, rate: 7, years: 3, frequency: 1 }).balance).toBeCloseTo(1225.04, 2);
  });
  it("quarterly, like a fixed deposit", () => {
    expect(lumpsum({ principal: 100_000, rate: 7, years: 5, frequency: 4 }).balance).toBeCloseTo(100_000 * Math.pow(1.0175, 20), 2);
  });
  it("validates frequency and range", () => {
    expect(validate(lumpsumInput, { principal: "1000", rate: "5", years: "10", frequency: "12" }).ok).toBe(true);
    expect(validate(lumpsumInput, { principal: "1000", rate: "5", years: "10", frequency: "7" }).ok).toBe(false);
    expect(validate(lumpsumInput, { principal: "1000", rate: "5", years: "500", frequency: "12" }).ok).toBe(false);
  });
});

describe("SIP", () => {
  it("is an ordinary annuity compounded monthly", () => {
    const r = sip({ monthly: 100, rate: 6, years: 1 });
    expect(r.balance).toBeCloseTo((100 * (Math.pow(1.005, 12) - 1)) / 0.005, 2);
    expect(r.invested).toBe(1200);
  });
  it("10,000 a month at 12% for 10 years", () => {
    const r = sip({ monthly: 10_000, rate: 12, years: 10 });
    expect(r.balance).toBeCloseTo((10_000 * (Math.pow(1.01, 120) - 1)) / 0.01, 0);
    expect(r.interest).toBeCloseTo(r.balance - 1_200_000, 2);
  });
  it("zero return just sums contributions", () => expect(sip({ monthly: 50, rate: 0, years: 2 })).toMatchObject({ balance: 1200, interest: 0 }));
  it("rejects a zero monthly amount", () => expect(validate(sipInput, { monthly: "0", rate: "12", years: "10" }).ok).toBe(false));
});

describe("loan EMI", () => {
  it("standard amortising payment", () => {
    // 250,000 at 6.5% over 30 years: well-known payment of 1,580.17
    expect(loanPayment({ principal: 250_000, rate: 6.5, years: 30 })).toMatchObject({ payments: 360, payment: 1580.17 });
  });
  it("yearly schedule pays the loan off exactly", () => {
    const r = loanPayment({ principal: 500_000, rate: 9, years: 5 })!;
    expect(r.yearly).toHaveLength(5);
    expect(r.yearly.at(-1)!.balance).toBe(0);
    expect(r.yearly.reduce((s, y) => s + y.principal, 0)).toBeCloseTo(500_000, 0);
    expect(r.yearly.reduce((s, y) => s + y.interest, 0)).toBeCloseTo(r.totalInterest, 0);
    expect(r.yearly[0].interest).toBeGreaterThan(r.yearly[4].interest);
  });
  it("zero interest divides evenly", () => {
    expect(loanPayment({ principal: 12_000, rate: 0, years: 1 })).toMatchObject({ payments: 12, payment: 1000, totalPaid: 12000, totalInterest: 0 });
  });
  it("a very short term rounds down to nothing", () => expect(loanPayment({ principal: 100, rate: 5, years: 0.01 })).toBeNull());
  it("rejects zero principal", () => expect(validate(loanInput, { principal: "0", rate: "5", years: "5" }).ok).toBe(false));
  it("stays finite for large values", () => expect(Number.isFinite(loanPayment({ principal: 1e12, rate: 50, years: 50 })!.payment)).toBe(true));
});

it("compound with no rate and no money is zero", () => expect(compound({ principal: 0, rate: 0, years: 1, frequency: 12, monthly: 0 }).balance).toBe(0));

import { cagr, goalSip, inflation, rd, salesTax, simpleInterest, swp } from "./finance";

describe("recurring deposit", () => {
  it("matches the bank formula: each deposit compounds quarterly for its remaining months", () => {
    const P = 5000, r = 7, n = 12;
    let expected = 0;
    for (let k = 0; k < n; k++) expected += P * Math.pow(1 + r / 400, (4 * (n - k)) / 12);
    expect(rd({ monthly: P, rate: r, years: 1 }).balance).toBeCloseTo(expected, 1);
  });
  it("invested is just the deposits", () => expect(rd({ monthly: 1000, rate: 6, years: 2 }).invested).toBe(24_000));
});

describe("simple interest", () => {
  it("P × r × t", () => expect(simpleInterest({ principal: 10_000, rate: 8, years: 3 })).toMatchObject({ interest: 2400, balance: 12_400 }));
  it("part years in the schedule", () => expect(simpleInterest({ principal: 1000, rate: 10, years: 1.5 }).yearly.map((y) => y.interest)).toEqual([100, 150]));
});

describe("CAGR", () => {
  it("doubling in 5 years is about 14.87%", () => expect(cagr({ start: 100, end: 200, years: 5 })).toBeCloseTo(14.87, 2));
  it("losing everything is -100%", () => expect(cagr({ start: 100, end: 0, years: 3 })).toBe(-100));
});

describe("inflation", () => {
  it("future cost and today's buying power", () => {
    const r = inflation({ amount: 100_000, rate: 6, years: 10 });
    expect(r.futureCost).toBeCloseTo(100_000 * Math.pow(1.06, 10), 2);
    expect(r.buyingPower).toBeCloseTo(100_000 / Math.pow(1.06, 10), 2);
  });
});

describe("SWP", () => {
  it("a corpus that out-earns its withdrawals lasts", () => {
    const r = swp({ corpus: 1_000_000, withdrawal: 5000, rate: 8, years: 10 });
    expect(r.monthsLasted).toBe(120);
    expect(r.balance).toBeGreaterThan(1_000_000);
    expect(r.withdrawn).toBe(600_000);
  });
  it("matches the closed form", () => {
    const i = 0.06 / 12, n = 60;
    const expected = 500_000 * Math.pow(1 + i, n) - (5000 * (Math.pow(1 + i, n) - 1)) / i;
    expect(swp({ corpus: 500_000, withdrawal: 5000, rate: 6, years: 5 }).balance).toBeCloseTo(expected, 0);
  });
  it("runs dry and says when", () => {
    const r = swp({ corpus: 100_000, withdrawal: 10_000, rate: 0, years: 5 });
    expect(r).toMatchObject({ monthsLasted: 10, balance: 0, withdrawn: 100_000 });
  });
});

describe("goal SIP", () => {
  it("is the inverse of the SIP maths", () => {
    const g = goalSip({ target: 1_000_000, rate: 12, years: 10 });
    expect(sip({ monthly: g.monthly, rate: 12, years: 10 }).balance).toBeCloseTo(1_000_000, -1);
  });
  it("zero return just divides", () => expect(goalSip({ target: 12_000, rate: 0, years: 1 }).monthly).toBe(1000));
});

describe("sales tax", () => {
  it("adds tax", () => expect(salesTax({ amount: 1000, rate: 18, mode: "add" })).toEqual({ net: 1000, tax: 180, gross: 1180 }));
  it("removes tax from an inclusive price", () => expect(salesTax({ amount: 1180, rate: 18, mode: "remove" })).toEqual({ net: 1000, tax: 180, gross: 1180 }));
});
