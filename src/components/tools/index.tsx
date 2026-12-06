import dynamic from "next/dynamic";
import type { ComponentType } from "react";

// One lazy chunk per category file, so a tool page only downloads its own category's code.
export const toolComponents: Record<string, ComponentType> = {
  "date-difference-calculator": dynamic(() => import("./time").then((m) => m.DateDifference)),
  "days-between-dates": dynamic(() => import("./time").then((m) => m.DaysBetween)),
  "time-duration-calculator": dynamic(() => import("./time").then((m) => m.TimeDuration)),
  "time-zone-converter": dynamic(() => import("./time").then((m) => m.TimeZoneConverter)),
  "working-days-calculator": dynamic(() => import("./time").then((m) => m.WorkingDays)),
  "countdown-timer": dynamic(() => import("./time").then((m) => m.CountdownTimer)),
  stopwatch: dynamic(() => import("./time").then((m) => m.Stopwatch)),
  "age-calculator": dynamic(() => import("./time").then((m) => m.AgeCalculator)),
  "hours-worked-calculator": dynamic(() => import("./work").then((m) => m.HoursWorked)),
  "overtime-calculator": dynamic(() => import("./work").then((m) => m.OvertimeCalculator)),
  "hourly-pay-calculator": dynamic(() => import("./work").then((m) => m.HourlyPay)),
  "billable-hours-calculator": dynamic(() => import("./work").then((m) => m.BillableHours)),
  "meeting-planner": dynamic(() => import("./work").then((m) => m.MeetingPlanner)),
  "online-calculator": dynamic(() => import("./calculators").then((m) => m.AllInOneCalculator)),
  "percentage-calculator": dynamic(() => import("./calculators").then((m) => m.PercentageCalculator)),
  "discount-calculator": dynamic(() => import("./calculators").then((m) => m.DiscountCalculator)),
  "profit-margin-calculator": dynamic(() => import("./calculators").then((m) => m.ProfitMargin)),
  "compound-interest-calculator": dynamic(() => import("./calculators").then((m) => m.CompoundInterest)),
  "loan-payment-calculator": dynamic(() => import("./calculators").then((m) => m.LoanPayment)),
  "word-counter": dynamic(() => import("./text").then((m) => m.WordCounter)),
  "character-counter": dynamic(() => import("./text").then((m) => m.CharacterCounter)),
  "case-converter": dynamic(() => import("./text").then((m) => m.CaseConverter)),
  "duplicate-line-remover": dynamic(() => import("./text").then((m) => m.DuplicateLineRemover)),
  "json-formatter": dynamic(() => import("./developer").then((m) => m.JsonFormatter)),
  "base64-encoder-decoder": dynamic(() => import("./developer").then((m) => m.Base64Tool)),
  "url-encoder-decoder": dynamic(() => import("./developer").then((m) => m.UrlTool)),
};
