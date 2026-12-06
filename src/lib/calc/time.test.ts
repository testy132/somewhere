import { describe, expect, it } from "vitest";
import { validate } from "@/lib/validate";
import {
  age, clockDuration, convertZone, countdownInput, dateDifference, daysBetween, formatClock,
  meetingTimes, parseHolidays, splitSeconds, timeRange, twoDates, workingDays, zoneConversion,
} from "./time";

const d = (s: string) => {
  const r = validate(twoDates, { start: s, end: s });
  if (!r.ok) throw new Error(r.error);
  return r.value.start;
};

describe("date validation", () => {
  it("rejects impossible and empty dates", () => {
    expect(validate(twoDates, { start: "2026-02-30", end: "2026-03-01" })).toMatchObject({ ok: false, error: "Start date is not a valid date." });
    expect(validate(twoDates, { start: "", end: "2026-03-01" })).toMatchObject({ ok: false, error: "Start date is required." });
    expect(validate(twoDates, { start: "2024-02-29", end: "2024-03-01" }).ok).toBe(true);
  });
  it("keeps years below 100", () => expect(d("0050-06-01").getFullYear()).toBe(50));
});

describe("dateDifference", () => {
  it("splits into years, months, days", () => {
    expect(dateDifference(d("2020-01-15"), d("2026-03-20"))).toMatchObject({ years: 6, months: 2, days: 5, totalDays: 2256, totalMonths: 74 });
  });
  it("is order independent and flags reversal", () => {
    const r = dateDifference(d("2026-03-20"), d("2020-01-15"));
    expect(r).toMatchObject({ reversed: true, years: 6, totalDays: 2256 });
  });
  it("is not thrown off by a DST change", () => {
    // 8 Mar 2026 is the US spring-forward day; the test runs in New York time.
    expect(dateDifference(d("2026-03-07"), d("2026-03-09")).totalDays).toBe(2);
  });
  it("same day is zero", () => expect(dateDifference(d("2026-01-01"), d("2026-01-01"))).toMatchObject({ years: 0, months: 0, days: 0, totalDays: 0 }));
  it("handles leap years", () => expect(dateDifference(d("2024-01-01"), d("2025-01-01")).totalDays).toBe(366));
});

describe("daysBetween", () => {
  it("counts weekdays and optionally the end day", () => {
    // Mon 5 Jan 2026 to Mon 12 Jan 2026
    expect(daysBetween(d("2026-01-05"), d("2026-01-12"), false)).toMatchObject({ days: 7, weekdays: 5, weekendDays: 2 });
    expect(daysBetween(d("2026-01-05"), d("2026-01-12"), true)).toMatchObject({ days: 8, weekdays: 6, weekendDays: 2 });
  });
  it("matches a day-by-day walk over a long range", () => {
    const start = d("2001-03-17");
    const r = daysBetween(start, d("2031-11-02"), true);
    let weekdays = 0;
    for (let i = 0; i < r.days; i++) {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i).getDay();
      if (day !== 0 && day !== 6) weekdays++;
    }
    expect(r.weekdays).toBe(weekdays);
  });
});

describe("workingDays", () => {
  it("excludes weekends and weekday holidays, both ends included", () => {
    const { valid } = parseHolidays("2026-12-25\n2026-12-26, 2027-01-01");
    // 21 Dec 2026 (Mon) to 1 Jan 2027 (Fri): 10 weekdays, minus 25 Dec (Fri) and 1 Jan (Fri); 26 Dec is a Saturday.
    expect(workingDays(d("2026-12-21"), d("2027-01-01"), valid)).toMatchObject({ calendarDays: 12, weekendDays: 2, holidaysExcluded: 2, workingDays: 8 });
  });
  it("ignores holidays outside the range and reports bad entries", () => {
    const h = parseHolidays("2025-12-25\nnot a date\n2026-13-01\n");
    expect(h.invalid).toEqual(["not a date", "2026-13-01"]);
    expect(workingDays(d("2026-01-05"), d("2026-01-09"), h.valid).workingDays).toBe(5);
  });
  it("a single weekend day has no working days", () => expect(workingDays(d("2026-01-10"), d("2026-01-10"), new Set()).workingDays).toBe(0));
});

describe("age", () => {
  it("computes years, months, days and the next birthday", () => {
    expect(age(d("1990-07-15"), d("2026-03-10"))).toMatchObject({ years: 35, months: 7, days: 23, nextAge: 36, daysToNextBirthday: 127 });
  });
  it("recognises the birthday itself", () => {
    expect(age(d("2000-03-10"), d("2026-03-10"))).toMatchObject({ years: 26, months: 0, days: 0, isBirthday: true, daysToNextBirthday: 0 });
  });
  it("treats 29 Feb birthdays as 28 Feb in common years", () => {
    const r = age(d("2004-02-29"), d("2026-02-27"))!;
    expect(r.years).toBe(21);
    expect(r.daysToNextBirthday).toBe(1);
  });
  it("returns null for a future birth date", () => expect(age(d("2030-01-01"), d("2026-01-01"))).toBeNull());
});

describe("clock durations", () => {
  it("handles same-day and overnight ranges", () => {
    const v = validate(timeRange, { start: "22:30", end: "06:15" });
    expect(v.ok && clockDuration(v.value.start, v.value.end)).toEqual({ seconds: 7 * 3600 + 45 * 60, overnight: true });
    expect(clockDuration(9 * 3600, 17 * 3600)).toEqual({ seconds: 8 * 3600, overnight: false });
  });
  it("rejects malformed times", () => expect(validate(timeRange, { start: "25:00", end: "01:00" }).ok).toBe(false));
  it("splits and formats", () => {
    expect(splitSeconds(3725)).toEqual({ hours: 1, minutes: 2, seconds: 5 });
    expect(formatClock(3_725_456, true)).toBe("01:02:05.45");
    expect(formatClock(-5)).toBe("00:00:00");
    expect(formatClock(360_000_000)).toBe("100:00:00");
  });
  it("validates countdown length", () => {
    expect(validate(countdownInput, { hours: 0, minutes: 1, seconds: 30 })).toEqual({ ok: true, value: 90_000 });
    expect(validate(countdownInput, { hours: 0, minutes: 0, seconds: 0 })).toMatchObject({ ok: false, error: "Set a time longer than zero." });
  });
});

describe("time zones", () => {
  it("converts New York to London across the date line of midnight", () => {
    const r = convertZone("2026-07-01T21:00", "America/New_York", "Europe/London");
    expect(r).toMatchObject({ toWall: "2026-07-02T02:00", fromOffset: "UTC-04:00", toOffset: "UTC+01:00", dayShift: 1, adjusted: null });
  });
  it("handles half-hour zones and going back a day", () => {
    expect(convertZone("2026-01-15T03:00", "Asia/Kolkata", "America/Los_Angeles")).toMatchObject({ toWall: "2026-01-14T13:30", dayShift: -1 });
  });
  it("flags a wall time skipped by DST", () => {
    const r = convertZone("2026-03-08T02:30", "America/New_York", "UTC");
    expect(r.adjusted).not.toBeNull();
  });
  it("uses Australian DST (opposite season)", () => {
    expect(convertZone("2026-01-10T12:00", "Australia/Sydney", "UTC").fromOffset).toBe("UTC+11:00");
  });
  it("rejects unknown zones", () => {
    expect(validate(zoneConversion, { dateTime: "2026-01-01T10:00", from: "Mars/Olympus", to: "UTC" })).toMatchObject({ ok: false, error: "From time zone is not a known time zone." });
  });
});

describe("meetingTimes", () => {
  it("classifies each participant's local time", () => {
    const r = meetingTimes("2026-03-17T10:00", "America/New_York", ["America/New_York", "Europe/London", "Australia/Sydney"], 60);
    expect(r.map((x) => [x.startWall, x.fit, x.dayShift])).toEqual([
      ["2026-03-17T10:00", "work", 0],
      ["2026-03-17T14:00", "work", 0],
      ["2026-03-18T01:00", "off", 1],
    ]);
  });
  it("marks early or late weekday slots as edge", () => {
    expect(meetingTimes("2026-03-17T08:00", "Europe/London", ["Europe/London"], 30)[0].fit).toBe("edge");
  });
  it("weekends are never working time", () => {
    expect(meetingTimes("2026-03-21T10:00", "Europe/London", ["Europe/London"], 30)[0].fit).toBe("off");
  });
});
