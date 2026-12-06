import { z } from "zod";
import { isMatch } from "date-fns";

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

/** Run a Zod schema and keep only the first message, which is what a form shows. */
export function validate<T>(schema: z.ZodType<T>, input: unknown): Outcome<T> {
  const r = schema.safeParse(input);
  return r.success ? { ok: true, value: r.data } : { ok: false, error: r.error.issues[0].message };
}

/** A text field holding a finite number, with an optional range. */
export function num(label: string, opts: { min?: number; max?: number; gt?: number; int?: boolean } = {}) {
  let n = z.number({ error: `${label} must be a number.` });
  if (opts.int) n = n.int(`${label} must be a whole number.`);
  if (opts.gt !== undefined) n = n.gt(opts.gt, `${label} must be more than ${opts.gt}.`);
  if (opts.min !== undefined) n = n.min(opts.min, `${label} must be at least ${opts.min}.`);
  if (opts.max !== undefined) n = n.max(opts.max, `${label} must be at most ${opts.max.toLocaleString("en-US")}.`);
  return z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .transform((s) => Number(s.replace(/,/g, "")))
    .pipe(n);
}

/** yyyy-MM-dd from an <input type="date">, as a local-midnight Date. */
export function isoDate(label: string) {
  return z
    .string()
    .min(1, `${label} is required.`)
    .refine((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && isMatch(s, "yyyy-MM-dd"), `${label} is not a valid date.`)
    .transform((s) => {
      const [y, m, d] = s.split("-").map(Number);
      const date = new Date(y, m - 1, d);
      date.setFullYear(y); // years 0-99 would otherwise map to 1900-1999
      return date;
    });
}

/** HH:mm or HH:mm:ss from an <input type="time">, as seconds after midnight. */
export function timeOfDay(label: string) {
  return z
    .string()
    .min(1, `${label} is required.`)
    .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, `${label} must be a time like 09:30.`)
    .transform((s) => {
      const [h, m, sec = 0] = s.split(":").map(Number);
      return h * 3600 + m * 60 + sec;
    });
}

export function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const timeZone = (label: string) => z.string().refine(isValidTimeZone, `${label} is not a known time zone.`);
