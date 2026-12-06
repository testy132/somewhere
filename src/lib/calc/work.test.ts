import { describe, expect, it } from "vitest";
import { validate } from "@/lib/validate";
import { billable, billableInput, overtime, overtimeInput, payBreakdown, payInput, shiftInput, shiftMinutes } from "./work";

const ok = <T,>(r: { ok: boolean; value?: T; error?: string }) => {
  if (!r.ok) throw new Error(r.error);
  return r.value as T;
};

describe("shiftMinutes", () => {
  it("subtracts the break", () => {
    const v = ok(validate(shiftInput, { start: "09:00", end: "17:30", breakMinutes: "30" }));
    expect(shiftMinutes(v.start, v.end, v.breakMinutes)).toEqual({ ok: true, minutes: 480, overnight: false });
  });
  it("supports overnight shifts", () => {
    expect(shiftMinutes(22 * 3600, 6 * 3600, 45)).toEqual({ ok: true, minutes: 435, overnight: true });
  });
  it("errors when the break is longer than the shift", () => {
    expect(shiftMinutes(9 * 3600, 10 * 3600, 90)).toMatchObject({ ok: false });
  });
  it("rejects a negative break", () => {
    expect(validate(shiftInput, { start: "09:00", end: "17:00", breakMinutes: "-5" })).toMatchObject({ ok: false, error: "Break must be at least 0." });
  });
});

describe("overtime", () => {
  it("pays time and a half over 40 hours", () => {
    const v = ok(validate(overtimeInput, { hours: "46", rate: "20", threshold: "40", multiplier: "1.5" }));
    expect(overtime(v)).toEqual({ regularHours: 40, overtimeHours: 6, regularPay: 800, overtimePay: 180, totalPay: 980, overtimeRate: 30 });
  });
  it("has no overtime under the threshold", () => {
    expect(overtime({ hours: 30, rate: 15.5, threshold: 40, multiplier: 1.5 })).toMatchObject({ overtimeHours: 0, totalPay: 465 });
  });
  it("accepts thousands separators and rejects text", () => {
    expect(validate(overtimeInput, { hours: "40", rate: "1,000", threshold: "40", multiplier: "1.5" }).ok).toBe(true);
    expect(validate(overtimeInput, { hours: "abc", rate: "1", threshold: "40", multiplier: "1.5" })).toMatchObject({ ok: false, error: "Hours worked must be a number." });
  });
});

describe("payBreakdown", () => {
  const base = { hoursPerWeek: "40", weeksPerYear: "52", daysPerWeek: "5" };
  it("hourly to annual", () => {
    expect(payBreakdown(ok(validate(payInput, { ...base, amount: "25", period: "hour" })))).toEqual({
      hourly: 25, daily: 200, weekly: 1000, biweekly: 2000, monthly: 4333.33, annual: 52000,
    });
  });
  it("annual to hourly", () => {
    expect(payBreakdown(ok(validate(payInput, { ...base, amount: "65000", period: "year" }))).hourly).toBe(31.25);
  });
  it("rejects zero hours per week", () => {
    expect(validate(payInput, { ...base, hoursPerWeek: "0", amount: "1", period: "hour" }).ok).toBe(false);
  });
});

describe("billable", () => {
  it("computes revenue and utilisation", () => {
    const v = ok(validate(billableInput, { totalHours: "160", billableHours: "120", rate: "95", targetPct: "80" }));
    expect(billable(v)).toEqual({ ok: true, revenue: 11400, nonBillableHours: 40, utilization: 75, effectiveRate: 71.25, hoursToTarget: 8 });
  });
  it("errors when billable exceeds total", () => {
    expect(billable({ totalHours: 10, billableHours: 12, rate: 1, targetPct: 80 })).toMatchObject({ ok: false });
  });
  it("zero total hours is zero utilisation, not NaN", () => {
    expect(billable({ totalHours: 0, billableHours: 0, rate: 50, targetPct: 80 })).toMatchObject({ utilization: 0, effectiveRate: 0 });
  });
});
