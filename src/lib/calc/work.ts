import { z } from "zod";
import { num, timeOfDay } from "@/lib/validate";
import { clockDuration } from "./time";

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

// ---------- Hours worked ----------

export const shiftInput = z.object({
  start: timeOfDay("Start time"),
  end: timeOfDay("End time"),
  breakMinutes: num("Break", { min: 0, max: 1440 }),
});

/** Paid minutes for one shift; an end before the start is an overnight shift. */
export function shiftMinutes(startSec: number, endSec: number, breakMinutes: number) {
  const { seconds, overnight } = clockDuration(startSec, endSec);
  const worked = seconds / 60 - breakMinutes;
  if (worked < 0) return { ok: false as const, error: "The break is longer than the shift." };
  return { ok: true as const, minutes: worked, overnight };
}

// ---------- Overtime ----------

export const overtimeInput = z.object({
  hours: num("Hours worked", { min: 0, max: 168 }),
  rate: num("Hourly rate", { min: 0, max: 1_000_000 }),
  threshold: num("Overtime after", { min: 0, max: 168 }),
  multiplier: num("Overtime multiplier", { min: 1, max: 10 }),
});

export function overtime(v: z.output<typeof overtimeInput>) {
  const regularHours = Math.min(v.hours, v.threshold);
  const overtimeHours = Math.max(0, v.hours - v.threshold);
  const regularPay = round2(regularHours * v.rate);
  const overtimePay = round2(overtimeHours * v.rate * v.multiplier);
  return { regularHours, overtimeHours, regularPay, overtimePay, totalPay: round2(regularPay + overtimePay), overtimeRate: round2(v.rate * v.multiplier) };
}

// ---------- Hourly pay ----------

export const payInput = z.object({
  amount: num("Pay", { min: 0, max: 1e9 }),
  period: z.enum(["hour", "year"]),
  hoursPerWeek: num("Hours per week", { gt: 0, max: 168 }),
  weeksPerYear: num("Weeks per year", { gt: 0, max: 52.18 }),
  daysPerWeek: num("Days per week", { gt: 0, max: 7 }),
});

export function payBreakdown(v: z.output<typeof payInput>) {
  const hoursPerYear = v.hoursPerWeek * v.weeksPerYear;
  const annual = v.period === "hour" ? v.amount * hoursPerYear : v.amount;
  const hourly = annual / hoursPerYear;
  const weekly = hourly * v.hoursPerWeek;
  return {
    hourly: round2(hourly),
    daily: round2(weekly / v.daysPerWeek),
    weekly: round2(weekly),
    biweekly: round2(weekly * 2),
    monthly: round2(annual / 12),
    annual: round2(annual),
  };
}

// ---------- Billable hours ----------

export const billableInput = z.object({
  totalHours: num("Total hours", { min: 0, max: 100_000 }),
  billableHours: num("Billable hours", { min: 0, max: 100_000 }),
  rate: num("Billing rate", { min: 0, max: 1_000_000 }),
  targetPct: num("Target utilisation", { min: 0, max: 100 }),
});

export function billable(v: z.output<typeof billableInput>) {
  if (v.billableHours > v.totalHours) return { ok: false as const, error: "Billable hours cannot exceed total hours." };
  const utilization = v.totalHours === 0 ? 0 : (v.billableHours / v.totalHours) * 100;
  return {
    ok: true as const,
    revenue: round2(v.billableHours * v.rate),
    nonBillableHours: round2(v.totalHours - v.billableHours),
    utilization: round2(utilization),
    effectiveRate: v.totalHours === 0 ? 0 : round2((v.billableHours * v.rate) / v.totalHours),
    hoursToTarget: round2(Math.max(0, (v.targetPct / 100) * v.totalHours - v.billableHours)),
  };
}
