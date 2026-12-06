import { z } from "zod";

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
