import { describe, expect, it } from "vitest";
import { validate } from "@/lib/validate";
import { compound, compoundInput, discount, loanInput, loanPayment, margin, percentChange, percentOf, priceForMargin, whatPercent } from "./finance";

describe("percentages", () => {
  it("three common questions", () => {
    expect(percentOf(15, 80)).toBe(12);
    expect(whatPercent(30, 120)).toBe(25);
    expect(percentChange(50, 65)).toBeCloseTo(30);
    expect(percentChange(-50, -25)).toBeCloseTo(50);
  });
  it("division by zero is null, not Infinity", () => {
    expect(whatPercent(5, 0)).toBeNull();
    expect(percentChange(0, 10)).toBeNull();
  });
});

describe("discount", () => {
  it("applies discount then tax", () => {
    expect(discount({ price: 79.99, discount: 25, tax: 8.25 })).toEqual({ savings: 20, salePrice: 59.99, taxAmount: 4.95, total: 64.94 });
  });
  it("100% off is free", () => expect(discount({ price: 10, discount: 100, tax: 20 }).total).toBe(0));
});

describe("margin", () => {
  it("margin and markup differ", () => {
    const r = margin({ cost: 60, revenue: 100 });
    expect(r.profit).toBe(40);
    expect(r.marginPct).toBeCloseTo(40);
    expect(r.markupPct).toBeCloseTo(66.667, 2);
  });
  it("loss gives negative margin; zero cost has no markup", () => {
    expect(margin({ cost: 120, revenue: 100 }).marginPct).toBeCloseTo(-20);
    expect(margin({ cost: 0, revenue: 10 }).markupPct).toBeNull();
    expect(margin({ cost: 5, revenue: 0 }).marginPct).toBeNull();
  });
  it("price for a target margin", () => {
    expect(priceForMargin(60, 40)).toBe(100);
    expect(priceForMargin(60, 100)).toBeNull();
  });
});

describe("compound", () => {
  it("matches the closed-form formula without contributions", () => {
    const r = compound({ principal: 10_000, rate: 5, years: 10, frequency: 12, monthly: 0 });
    expect(r.balance).toBeCloseTo(10_000 * Math.pow(1 + 0.05 / 12, 120), 2);
    expect(r.yearly).toHaveLength(10);
  });
  it("annual compounding gives exactly (1+r)^t", () => {
    expect(compound({ principal: 1000, rate: 7, years: 3, frequency: 1, monthly: 0 }).balance).toBeCloseTo(1225.04, 2);
  });
  it("adds monthly contributions (ordinary annuity)", () => {
    const r = compound({ principal: 0, rate: 6, years: 1, frequency: 12, monthly: 100 });
    expect(r.balance).toBeCloseTo((100 * (Math.pow(1.005, 12) - 1)) / 0.005, 2);
    expect(r.contributions).toBe(1200);
  });
  it("zero rate just sums contributions", () => {
    expect(compound({ principal: 500, rate: 0, years: 2, frequency: 4, monthly: 50 })).toMatchObject({ balance: 1700, interest: 0 });
  });
  it("validates frequency and range", () => {
    expect(validate(compoundInput, { principal: "1000", rate: "5", years: "10", frequency: "12", monthly: "0" }).ok).toBe(true);
    expect(validate(compoundInput, { principal: "1000", rate: "5", years: "10", frequency: "7", monthly: "0" }).ok).toBe(false);
    expect(validate(compoundInput, { principal: "1000", rate: "5", years: "500", frequency: "12", monthly: "0" }).ok).toBe(false);
  });
});

describe("loanPayment", () => {
  it("standard amortising payment", () => {
    // $250,000 at 6.5% over 30 years: well-known payment of $1,580.17
    expect(loanPayment({ principal: 250_000, rate: 6.5, years: 30 })).toMatchObject({ payments: 360, payment: 1580.17 });
  });
  it("zero interest divides evenly", () => {
    expect(loanPayment({ principal: 12_000, rate: 0, years: 1 })).toEqual({ payments: 12, payment: 1000, totalPaid: 12000, totalInterest: 0 });
  });
  it("a very short term rounds down to nothing", () => expect(loanPayment({ principal: 100, rate: 5, years: 0.01 })).toBeNull());
  it("rejects zero principal", () => expect(validate(loanInput, { principal: "0", rate: "5", years: "5" }).ok).toBe(false));
  it("stays finite for large values", () => {
    const r = loanPayment({ principal: 1e12, rate: 100, years: 50 })!;
    expect(Number.isFinite(r.payment)).toBe(true);
  });
});
