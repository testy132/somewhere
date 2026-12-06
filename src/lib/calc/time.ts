import { addYears, differenceInCalendarDays, intervalToDuration, isSameDay } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { z } from "zod";
import { isoDate, timeOfDay, timeZone } from "@/lib/validate";

// ---------- Date difference / days between ----------

export const twoDates = z.object({ start: isoDate("Start date"), end: isoDate("End date") });

export function dateDifference(a: Date, b: Date) {
  const [start, end] = a <= b ? [a, b] : [b, a];
  const d = intervalToDuration({ start, end });
  const totalDays = differenceInCalendarDays(end, start);
  return {
    reversed: a > b,
    years: d.years ?? 0,
    months: d.months ?? 0,
    days: d.days ?? 0,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    weekRemainder: totalDays % 7,
    totalMonths: (d.years ?? 0) * 12 + (d.months ?? 0),
  };
}

/** Weekdays (Mon-Fri) in [start, start + count) without walking every day. */
function countWeekdays(start: Date, count: number) {
  const full = Math.floor(count / 7);
  let weekdays = full * 5;
  for (let i = 0, dow = start.getDay(); i < count % 7; i++, dow = (dow + 1) % 7) if (dow !== 0 && dow !== 6) weekdays++;
  return weekdays;
}

export function daysBetween(a: Date, b: Date, includeEnd: boolean) {
  const [start, end] = a <= b ? [a, b] : [b, a];
  const days = differenceInCalendarDays(end, start) + (includeEnd ? 1 : 0);
  const weekdays = countWeekdays(start, days);
  return { reversed: a > b, days, weekdays, weekendDays: days - weekdays };
}

// ---------- Working days ----------

export const workingDaysInput = twoDates.extend({ holidays: z.string() });

/** Parse one yyyy-MM-dd per line (commas also accepted); returns the bad entries too. */
export function parseHolidays(text: string) {
  const valid = new Set<string>();
  const invalid: string[] = [];
  for (const raw of text.split(/[\n,]+/)) {
    const s = raw.trim();
    if (!s) continue;
    const r = isoDate("Holiday").safeParse(s);
    if (r.success) valid.add(s);
    else invalid.push(s);
  }
  return { valid, invalid };
}

/** Business days between two dates, both ends included, minus weekday holidays. */
export function workingDays(a: Date, b: Date, holidays: Set<string>) {
  const [start, end] = a <= b ? [a, b] : [b, a];
  const calendarDays = differenceInCalendarDays(end, start) + 1;
  const weekdays = countWeekdays(start, calendarDays);
  let holidaysExcluded = 0;
  for (const h of holidays) {
    const [y, m, d] = h.split("-").map(Number);
    const day = new Date(y, m - 1, d);
    day.setFullYear(y);
    if (day >= start && day <= end && day.getDay() !== 0 && day.getDay() !== 6) holidaysExcluded++;
  }
  return {
    reversed: a > b,
    calendarDays,
    weekendDays: calendarDays - weekdays,
    holidaysExcluded,
    workingDays: weekdays - holidaysExcluded,
  };
}

// ---------- Age ----------

export const ageInput = z.object({ birth: isoDate("Date of birth"), asOf: isoDate("Age on") });

export function age(birth: Date, asOf: Date) {
  if (birth > asOf) return null;
  const d = intervalToDuration({ start: birth, end: asOf });
  const years = d.years ?? 0;
  // date-fns maps 29 Feb to 28 Feb in common years, the most common convention.
  const isBirthday = isSameDay(addYears(birth, years), asOf);
  const next = isBirthday ? asOf : addYears(birth, years + 1);
  return {
    years,
    months: d.months ?? 0,
    days: d.days ?? 0,
    totalDays: differenceInCalendarDays(asOf, birth),
    totalMonths: years * 12 + (d.months ?? 0),
    isBirthday,
    nextBirthday: next,
    daysToNextBirthday: differenceInCalendarDays(next, asOf),
    nextAge: isBirthday ? years : years + 1,
  };
}

// ---------- Time duration ----------

export const timeRange = z.object({ start: timeOfDay("Start time"), end: timeOfDay("End time") });

/** Seconds from start to end on a clock; an end before the start means the next day. */
export function clockDuration(startSec: number, endSec: number) {
  const overnight = endSec < startSec;
  const seconds = overnight ? endSec + 86_400 - startSec : endSec - startSec;
  return { seconds, overnight };
}

export function splitSeconds(total: number) {
  const s = Math.max(0, Math.round(total));
  return { hours: Math.floor(s / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

// ---------- Timers ----------

/** 01:02:03 or 01:02:03.45 (centiseconds); hours keep growing past 99. */
export function formatClock(ms: number, withCentis = false) {
  const t = Math.max(0, ms);
  const centis = Math.floor(t / 10) % 100;
  const { hours, minutes, seconds } = splitSeconds(Math.floor(t / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(hours)}:${p(minutes)}:${p(seconds)}${withCentis ? `.${p(centis)}` : ""}`;
}

export const countdownInput = z
  .object({
    hours: z.number().int().min(0).max(99),
    minutes: z.number().int().min(0).max(59),
    seconds: z.number().int().min(0).max(59),
  })
  .transform((v) => (v.hours * 3600 + v.minutes * 60 + v.seconds) * 1000)
  .refine((ms) => ms > 0, "Set a time longer than zero.");

// ---------- Time zones ----------

export const zoneConversion = z.object({
  dateTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Enter a date and time."),
  from: timeZone("From time zone"),
  to: timeZone("To time zone"),
});

export function offsetLabel(instant: Date, tz: string) {
  const o = formatInTimeZone(instant, tz, "xxx");
  return o === "+00:00" ? "UTC" : `UTC${o}`;
}

/**
 * Convert a wall-clock time in one zone to another. `adjusted` is set when the
 * wall time does not exist in the source zone (skipped by a DST change).
 */
export function convertZone(localDateTime: string, from: string, to: string) {
  const instant = fromZonedTime(localDateTime, from);
  const roundTrip = formatInTimeZone(instant, from, "yyyy-MM-dd'T'HH:mm");
  return {
    instant,
    adjusted: roundTrip !== localDateTime ? roundTrip : null,
    toWall: formatInTimeZone(instant, to, "yyyy-MM-dd'T'HH:mm"),
    fromOffset: offsetLabel(instant, from),
    toOffset: offsetLabel(instant, to),
    dayShift: differenceInCalendarDays(
      new Date(formatInTimeZone(instant, to, "yyyy-MM-dd'T'00:00")),
      new Date(roundTrip.slice(0, 10) + "T00:00"),
    ),
  };
}

/** Local time for each participant zone, flagged when inside 9:00-17:00 on a weekday. */
export function meetingTimes(localDateTime: string, baseZone: string, zones: string[], durationMin: number) {
  const startInstant = fromZonedTime(localDateTime, baseZone);
  const endInstant = new Date(startInstant.getTime() + durationMin * 60_000);
  const baseDay = localDateTime.slice(0, 10);
  return zones.map((zone) => {
    const startWall = formatInTimeZone(startInstant, zone, "yyyy-MM-dd'T'HH:mm");
    const endWall = formatInTimeZone(endInstant, zone, "yyyy-MM-dd'T'HH:mm");
    const dow = Number(formatInTimeZone(startInstant, zone, "i")); // 1 = Mon ... 7 = Sun
    const startMin = toMinutes(startWall.slice(11));
    const endMin = endWall.slice(0, 10) === startWall.slice(0, 10) ? toMinutes(endWall.slice(11)) : 24 * 60 + toMinutes(endWall.slice(11));
    const workHours = dow <= 5 && startMin >= 9 * 60 && endMin <= 17 * 60;
    const edge = !workHours && dow <= 5 && startMin >= 7 * 60 && endMin <= 20 * 60;
    return {
      zone,
      startWall,
      endWall,
      offset: offsetLabel(startInstant, zone),
      dayShift: differenceInCalendarDays(new Date(startWall.slice(0, 10) + "T00:00"), new Date(baseDay + "T00:00")),
      fit: workHours ? ("work" as const) : edge ? ("edge" as const) : ("off" as const),
    };
  });
}

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
