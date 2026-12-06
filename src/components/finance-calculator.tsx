"use client";

import { useId, useState } from "react";
import { Calculator, Check, Copy, Flame, Home, Landmark, LineChart, PiggyBank, Receipt, RotateCcw, Target, TrendingUp, Wallet } from "lucide-react";
import * as fin from "@/lib/calc/finance";
import { currencySymbol } from "@/lib/currency";
import { type makeFormat, useCurrency, useFormat } from "@/lib/format";
import { track } from "@/lib/analytics";
import { validate } from "@/lib/validate";
import { cn } from "@/lib/utils";

type Fmt = ReturnType<typeof makeFormat>;
type Vals = Record<string, string>;
type Field = { key: string; label: string; kind: "money" | "pct" | "years"; min: number; max: number; step: number; init: string };
type Choice = { key: string; label: string; options: [value: string, label: string][]; init: string };
type Row = { year: number; a: number; b: number; balance: number };
type Out = {
  headline: string;
  headlineLabel: string;
  /** Two parts of the whole, drawn as the ring: blue then amber. */
  parts?: [number, number];
  lines: [label: string, value: string, color?: "blue" | "amber"][];
  total?: [label: string, value: string];
  note?: string;
  rows?: Row[];
  cols?: [string, string, string];
};
type Mode = { id: string; label: string; icon: typeof Home; blurb: string; fields: Field[]; choice?: Choice; run: (v: Vals, f: Fmt) => Out | { error: string } };

const rate = (label = "Interest rate (yearly)", init = "8"): Field => ({ key: "rate", label, kind: "pct", min: 1, max: 30, step: 0.1, init });
const years = (label = "Time period", init = "10"): Field => ({ key: "years", label, kind: "years", min: 1, max: 40, step: 1, init });
const growthRows = (yearly: fin.YearRow[]): Row[] => yearly.map((y) => ({ year: y.year, a: y.invested, b: y.interest, balance: y.balance }));

/** Runs a schema, then the module's maths; the first validation message is shown instead of a result. */
function run<T>(schema: Parameters<typeof validate<T>>[0], v: Vals, out: (x: T) => Out | { error: string }) {
  const p = validate(schema, v);
  return p.ok ? out(p.value) : { error: p.error };
}

const MODES: Mode[] = [
  {
    id: "loan",
    label: "Loan EMI",
    icon: Home,
    blurb: "Monthly payment for a home, car or personal loan",
    fields: [{ key: "principal", label: "Loan amount", kind: "money", min: 10000, max: 50000000, step: 10000, init: "2500000" }, rate(undefined, "8.5"), years("Loan term", "20")],
    run: (v, f) =>
      run(fin.loanInput, v, (x) => {
        const r = fin.loanPayment(x);
        if (!r) return { error: "The loan term is too short." };
        return {
          headline: f.money(r.payment),
          headlineLabel: `Monthly EMI for ${r.payments} months`,
          parts: [x.principal, r.totalInterest],
          lines: [["Principal", f.money(x.principal), "blue"], ["Total interest", f.money(r.totalInterest), "amber"]],
          total: ["Total amount paid", f.money(r.totalPaid)],
          rows: r.yearly.map((y) => ({ year: y.year, a: y.principal, b: y.interest, balance: y.balance })),
          cols: ["Principal paid", "Interest paid", "Balance left"],
        };
      }),
  },
  {
    id: "sip",
    label: "SIP",
    icon: PiggyBank,
    blurb: "Growth of a fixed amount invested every month",
    fields: [{ key: "monthly", label: "Monthly investment", kind: "money", min: 500, max: 500000, step: 500, init: "5000" }, rate("Expected return (yearly)", "12"), years()],
    run: (v, f) => run(fin.sipInput, v, (x) => growthOut(fin.sip(x), `Value after ${x.years} years`, "Invested", f)),
  },
  {
    id: "lumpsum",
    label: "Lump sum",
    icon: TrendingUp,
    blurb: "Growth of a one-time investment or fixed deposit",
    fields: [{ key: "principal", label: "Investment", kind: "money", min: 1000, max: 50000000, step: 1000, init: "100000" }, rate(undefined, "10"), years()],
    choice: { key: "frequency", label: "Compounding", options: [["1", "Yearly"], ["2", "Half-yearly"], ["4", "Quarterly"], ["12", "Monthly"]], init: "1" },
    run: (v, f) => run(fin.lumpsumInput, v, (x) => growthOut(fin.lumpsum(x), `Value after ${x.years} years`, "Invested", f)),
  },
  {
    id: "rd",
    label: "RD",
    icon: Landmark,
    blurb: "Maturity of a recurring deposit: a fixed deposit every month, compounded quarterly",
    fields: [{ key: "monthly", label: "Monthly deposit", kind: "money", min: 500, max: 500000, step: 500, init: "5000" }, rate(undefined, "7"), years(undefined, "5")],
    run: (v, f) => run(fin.rdInput, v, (x) => growthOut(fin.rd(x), "Maturity value", "Total deposits", f, "Interest earned")),
  },
  {
    id: "swp",
    label: "SWP",
    icon: Wallet,
    blurb: "A fixed monthly withdrawal from an investment that keeps growing",
    fields: [
      { key: "corpus", label: "Total investment", kind: "money", min: 10000, max: 50000000, step: 10000, init: "1000000" },
      { key: "withdrawal", label: "Monthly withdrawal", kind: "money", min: 500, max: 500000, step: 500, init: "8000" },
      rate("Expected return (yearly)", "8"),
      years(),
    ],
    run: (v, f) =>
      run(fin.swpInput, v, (x) => {
        const r = fin.swp(x);
        const months = Math.round(x.years * 12);
        return {
          headline: f.money(r.balance),
          headlineLabel: `Balance left after ${x.years} years`,
          parts: [r.withdrawn, r.balance],
          lines: [["Total withdrawn", f.money(r.withdrawn), "blue"], ["Balance left", f.money(r.balance), "amber"]],
          total: ["Returns earned", f.money(r.returns)],
          note: r.monthsLasted < months ? `The money runs out after ${r.monthsLasted} months.` : undefined,
          rows: growthRows(r.yearly),
          cols: ["Withdrawn so far", "Returns so far", "Balance"],
        };
      }),
  },
  {
    id: "goal",
    label: "Goal",
    icon: Target,
    blurb: "How much to invest every month to reach a target",
    fields: [{ key: "target", label: "Target amount", kind: "money", min: 10000, max: 100000000, step: 10000, init: "1000000" }, rate("Expected return (yearly)", "12"), years()],
    run: (v, f) =>
      run(fin.goalInput, v, (x) => {
        const r = fin.goalSip(x);
        return {
          headline: f.money(r.monthly),
          headlineLabel: "Monthly investment needed",
          parts: [r.invested, Math.max(r.returns, 0)],
          lines: [["You invest", f.money(r.invested), "blue"], ["Estimated returns", f.money(r.returns), "amber"]],
          total: ["Target amount", f.money(x.target)],
        };
      }),
  },
  {
    id: "cagr",
    label: "CAGR",
    icon: LineChart,
    blurb: "The steady yearly growth rate between a start and an end value",
    fields: [
      { key: "start", label: "Starting value", kind: "money", min: 1000, max: 50000000, step: 1000, init: "100000" },
      { key: "end", label: "Ending value", kind: "money", min: 0, max: 100000000, step: 1000, init: "250000" },
      years(undefined, "5"),
    ],
    run: (v, f) =>
      run(fin.cagrInput, v, (x) => ({
        headline: f.pct(fin.cagr(x)),
        headlineLabel: "Yearly growth rate (CAGR)",
        parts: [Math.min(x.start, x.end), Math.max(x.end - x.start, 0)],
        lines: [["Starting value", f.money(x.start), "blue"], [x.end >= x.start ? "Gain" : "Loss", f.money(Math.abs(x.end - x.start)), "amber"]],
        total: ["Ending value", f.money(x.end)],
      })),
  },
  {
    id: "inflation",
    label: "Inflation",
    icon: Flame,
    blurb: "What something will cost in future, and what today's money will be worth",
    fields: [{ key: "amount", label: "Amount today", kind: "money", min: 1000, max: 50000000, step: 1000, init: "100000" }, rate("Inflation rate (yearly)", "6"), years()],
    run: (v, f) =>
      run(fin.inflationInput, v, (x) => {
        const r = fin.inflation(x);
        return {
          headline: f.money(r.futureCost),
          headlineLabel: `Cost after ${x.years} years`,
          parts: [x.amount, r.futureCost - x.amount],
          lines: [["Cost today", f.money(x.amount), "blue"], ["Price rise", f.money(r.futureCost - x.amount), "amber"]],
          total: [`${f.money(x.amount)} will feel like`, f.money(r.buyingPower)],
          rows: growthRows(r.yearly),
          cols: ["Cost today", "Price rise", "Cost that year"],
        };
      }),
  },
  {
    id: "simple",
    label: "Simple interest",
    icon: Calculator,
    blurb: "Interest on the principal only, with no compounding",
    fields: [{ key: "principal", label: "Principal", kind: "money", min: 1000, max: 50000000, step: 1000, init: "100000" }, rate(), years(undefined, "5")],
    run: (v, f) => run(fin.simpleInput, v, (x) => growthOut(fin.simpleInterest(x), "Total amount", "Principal", f, "Interest", ["Principal", "Interest", "Total"])),
  },
  {
    id: "gst",
    label: "GST / VAT",
    icon: Receipt,
    blurb: "Add tax to a price, or take it out of a tax-inclusive price",
    fields: [{ key: "amount", label: "Amount", kind: "money", min: 100, max: 10000000, step: 100, init: "10000" }, { key: "rate", label: "Tax rate", kind: "pct", min: 0, max: 40, step: 0.5, init: "18" }],
    choice: { key: "mode", label: "Price is", options: [["add", "Before tax"], ["remove", "Including tax"]], init: "add" },
    run: (v, f) =>
      run(fin.taxInput, v, (x) => {
        const r = fin.salesTax(x);
        return {
          headline: f.money(x.mode === "add" ? r.gross : r.net),
          headlineLabel: x.mode === "add" ? "Price including tax" : "Price before tax",
          parts: [r.net, r.tax],
          lines: [["Price before tax", f.money(r.net), "blue"], ["Tax", f.money(r.tax), "amber"]],
          total: ["Price including tax", f.money(r.gross)],
        };
      }),
  },
];

function growthOut(r: { balance: number; invested: number; interest: number; yearly: fin.YearRow[] }, headlineLabel: string, baseLabel: string, f: Fmt, extraLabel = "Estimated returns", cols: [string, string, string] = ["Invested", "Returns", "Value"]): Out {
  return {
    headline: f.money(r.balance),
    headlineLabel,
    parts: [r.invested, r.interest],
    lines: [[baseLabel, f.money(r.invested), "blue"], [extraLabel, f.money(r.interest), "amber"]],
    total: ["Total value", f.money(r.balance)],
    rows: growthRows(r.yearly),
    cols,
  };
}

const initial = (m: Mode): Vals => Object.fromEntries([...m.fields.map((x) => [x.key, x.init]), ...(m.choice ? [[m.choice.key, m.choice.init]] : [])]);

export function FinanceCalculator() {
  const [modeId, setModeId] = useState("loan");
  const [vals, setVals] = useState(() => Object.fromEntries(MODES.map((m) => [m.id, initial(m)])) as Record<string, Vals>);
  const f = useFormat();
  const { code } = useCurrency();
  const sym = currencySymbol(code, f.locale);
  const name = useId();
  const mode = MODES.find((m) => m.id === modeId)!;
  const v = vals[mode.id];
  const set = (k: string) => (val: string) => setVals((s) => ({ ...s, [mode.id]: { ...s[mode.id], [k]: val } }));
  const out = mode.run(v, f);

  return (
    <section data-smartlink-id="finance-calculator" aria-label="Finance calculator" className="card-premium overflow-hidden rounded-3xl">
      <div
        role="radiogroup"
        aria-label="Calculator"
        className="relative flex gap-1 overflow-x-auto border-b border-border/70 bg-muted/50 p-1.5 [scrollbar-width:none] sm:grid sm:grid-cols-5 sm:p-2"
      >
        {MODES.map((m) => (
          <label
            key={m.id}
            className="relative flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-brand has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input type="radio" name={name} value={m.id} checked={modeId === m.id} onChange={() => setModeId(m.id)} className="sr-only" />
            <m.icon aria-hidden className="size-4.5" />
            {m.label}
          </label>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_1.05fr]">
        <div className="space-y-7 p-5 sm:p-8">
          <p className="text-sm text-muted-foreground">{mode.blurb}.</p>
          {mode.fields.map((fd) => (
            <SliderField
              key={`${mode.id}-${fd.key}`}
              label={fd.label}
              value={v[fd.key]}
              onChange={set(fd.key)}
              min={fd.min}
              max={fd.max}
              step={fd.step}
              prefix={fd.kind === "money" ? sym : undefined}
              suffix={fd.kind === "pct" ? "%" : fd.kind === "years" ? "years" : undefined}
            />
          ))}
          {mode.choice && (
            <div>
              <p className="mb-2 text-sm font-medium">{mode.choice.label}</p>
              <div role="radiogroup" aria-label={mode.choice.label} className="flex flex-wrap gap-2">
                {mode.choice.options.map(([val, label]) => (
                  <label
                    key={val}
                    className="cursor-pointer rounded-full border px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground has-checked:border-brand has-checked:bg-accent has-checked:text-brand has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                  >
                    <input type="radio" name={`${name}-${mode.choice!.key}`} value={val} checked={v[mode.choice!.key] === val} onChange={() => set(mode.choice!.key)(val)} className="sr-only" />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setVals((s) => ({ ...s, [mode.id]: initial(mode) }));
              track("reset_tool", mode.id);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <RotateCcw aria-hidden className="size-4" /> Reset
          </button>
        </div>

        <ResultPanel modeId={mode.id} out={out} />
      </div>

      {"rows" in out && out.rows && out.cols && <YearTable rows={out.rows} cols={out.cols} />}
    </section>
  );
}

function ResultPanel({ modeId, out }: { modeId: string; out: Out | { error: string } }) {
  const [copied, setCopied] = useState(false);
  return (
    <section aria-label="Result" aria-live="polite" className="relative border-t border-border/70 bg-gradient-to-br from-primary to-[#1e3a8a] p-5 text-white sm:p-8 lg:border-t-0 lg:border-l">
      {"error" in out ? (
        <p className="rounded-xl bg-white/10 px-4 py-3 text-sm">{out.error}</p>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-blue-100">{out.headlineLabel}</p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard?.writeText(out.headline).catch(() => {});
                track("copy_result", modeId);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"
            >
              {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums break-all sm:text-5xl">{out.headline}</p>
          {out.note && <p className="mt-3 rounded-xl bg-amber-300/15 px-3 py-2 text-sm text-amber-100">{out.note}</p>}

          <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            {out.parts && <Donut parts={out.parts} />}
            <dl className="w-full space-y-3 text-sm">
              {out.lines.map(([label, value, color]) => (
                <Line key={label} color={color} label={label} value={value} />
              ))}
              {out.total && <Line label={out.total[0]} value={out.total[1]} strong />}
            </dl>
          </div>
        </>
      )}
    </section>
  );
}

function Line({ color, label, value, strong }: { color?: "blue" | "amber"; label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between gap-3", strong && "border-t border-white/15 pt-3")}>
      <dt className="flex items-center gap-2 text-blue-100">
        {color && <span aria-hidden className={cn("size-2.5 rounded-full", color === "blue" ? "bg-sky-300" : "bg-amber-300")} />}
        {label}
      </dt>
      <dd className={cn("text-right tabular-nums", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}

/** Share of the whole that is the second part; decorative, the numbers sit beside it. */
function Donut({ parts: [a, b] }: { parts: [number, number] }) {
  const total = Math.max(a, 0) + Math.max(b, 0);
  const share = total > 0 ? Math.max(b, 0) / total : 0;
  const C = 2 * Math.PI * 40;
  return (
    <svg viewBox="0 0 100 100" className="size-36 shrink-0 -rotate-90" aria-hidden>
      <circle cx="50" cy="50" r="40" fill="none" strokeWidth="14" className="stroke-sky-300" />
      <circle cx="50" cy="50" r="40" fill="none" strokeWidth="14" className="stroke-amber-300 transition-[stroke-dasharray] duration-500" strokeDasharray={`${share * C} ${C}`} />
    </svg>
  );
}

function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
}) {
  const id = useId();
  const n = Number(value.replace(/,/g, ""));
  const pos = Number.isFinite(n) ? Math.min(Math.max(n, min), max) : min;
  const pct = ((pos - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <div className="flex h-10 w-40 items-center gap-1 rounded-xl border bg-card px-3 shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40 sm:w-44">
          {prefix && <span className="text-sm text-muted-foreground">{prefix}</span>}
          <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            inputMode="decimal"
            autoComplete="off"
            className="w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
          />
          {suffix && <span className="shrink-0 text-sm text-muted-foreground">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={pos}
        onChange={(e) => onChange(e.target.value)}
        style={{ background: `linear-gradient(to right, var(--color-brand) ${pct}%, var(--color-muted) ${pct}%)` }}
        className="range mt-3 w-full"
      />
    </div>
  );
}

function YearTable({ rows, cols: [a, b, c] }: { rows: Row[]; cols: [string, string, string] }) {
  const f = useFormat();
  return (
    <details className="group border-t border-border/70">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-medium text-primary marker:hidden sm:px-8">
        Year-by-year breakdown
        <span aria-hidden className="text-muted-foreground transition group-open:rotate-180">⌄</span>
      </summary>
      <div className="max-h-96 overflow-auto px-2 pb-4 sm:px-6">
        <table className="w-full text-sm tabular-nums">
          <thead className="sticky top-0 bg-card text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Year</th>
              <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">{a}</th>
              <th className="px-3 py-2 text-right font-medium">{b}</th>
              <th className="px-3 py-2 text-right font-medium">{c}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.year} className="border-t border-border/60">
                <td className="px-3 py-2">{r.year}</td>
                <td className="hidden px-3 py-2 text-right sm:table-cell">{f.money(r.a)}</td>
                <td className="px-3 py-2 text-right">{f.money(r.b)}</td>
                <td className="px-3 py-2 text-right font-medium">{f.money(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
