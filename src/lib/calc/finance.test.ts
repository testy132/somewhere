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
