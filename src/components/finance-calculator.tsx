"use client";

import { useId, useState } from "react";
import { Check, Copy, Home, PiggyBank, RotateCcw, TrendingUp } from "lucide-react";
import { loanInput, loanPayment, lumpsum, lumpsumInput, sip, sipInput } from "@/lib/calc/finance";
import { currencySymbol } from "@/lib/currency";
import { useCurrency, useFormat } from "@/lib/format";
import { track } from "@/lib/analytics";
import { validate } from "@/lib/validate";
import { cn } from "@/lib/utils";

type Mode = "loan" | "sip" | "lumpsum";

const MODES: { id: Mode; label: string; icon: typeof Home; blurb: string }[] = [
  { id: "loan", label: "Loan EMI", icon: Home, blurb: "Monthly payment for a home, car or personal loan" },
  { id: "sip", label: "SIP", icon: PiggyBank, blurb: "Growth of a fixed amount invested every month" },
  { id: "lumpsum", label: "Lump sum", icon: TrendingUp, blurb: "Growth of a one-time investment or fixed deposit" },
];

const INIT = {
  loan: { principal: "2500000", rate: "8.5", years: "20" },
  sip: { monthly: "5000", rate: "12", years: "10" },
  lumpsum: { principal: "100000", rate: "10", years: "10", frequency: "1" },
};

export function FinanceCalculator() {
  const [mode, setMode] = useState<Mode>("loan");
  const [v, setV] = useState(INIT);
  const f = useFormat();
  const { code } = useCurrency();
  const sym = currencySymbol(code, f.locale);
  const set =
    <M extends Mode>(m: M, k: keyof (typeof INIT)[M]) =>
    (val: string) =>
      setV((s) => ({ ...s, [m]: { ...s[m], [k]: val } }));

  const result = compute(mode, v);
  const name = useId();

  return (
    <section data-smartlink-id="finance-calculator" aria-label="Finance calculator" className="card-premium overflow-hidden rounded-3xl">
      <div role="radiogroup" aria-label="Calculator" className="grid grid-cols-3 gap-1 border-b border-border/70 bg-muted/50 p-1.5 sm:p-2">
        {MODES.map((m) => (
          <label
            key={m.id}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-brand has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50 sm:flex-row sm:justify-center sm:gap-2 sm:py-3 sm:text-base"
          >
            <input type="radio" name={name} value={m.id} checked={mode === m.id} onChange={() => setMode(m.id)} className="sr-only" />
            <m.icon aria-hidden className="size-5" />
            {m.label}
          </label>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_1.05fr]">
        <div className="space-y-7 p-5 sm:p-8">
          <p className="text-sm text-muted-foreground">{MODES.find((m) => m.id === mode)!.blurb}.</p>
          {mode === "loan" && (
            <>
              <SliderField label="Loan amount" prefix={sym} value={v.loan.principal} onChange={set("loan", "principal")} min={10000} max={50000000} step={10000} />
              <SliderField label="Interest rate (yearly)" suffix="%" value={v.loan.rate} onChange={set("loan", "rate")} min={1} max={30} step={0.1} />
              <SliderField label="Loan term" suffix="years" value={v.loan.years} onChange={set("loan", "years")} min={1} max={40} step={1} />
            </>
          )}
          {mode === "sip" && (
            <>
              <SliderField label="Monthly investment" prefix={sym} value={v.sip.monthly} onChange={set("sip", "monthly")} min={500} max={500000} step={500} />
              <SliderField label="Expected return (yearly)" suffix="%" value={v.sip.rate} onChange={set("sip", "rate")} min={1} max={30} step={0.1} />
              <SliderField label="Time period" suffix="years" value={v.sip.years} onChange={set("sip", "years")} min={1} max={40} step={1} />
            </>
          )}
          {mode === "lumpsum" && (
            <>
              <SliderField label="Investment" prefix={sym} value={v.lumpsum.principal} onChange={set("lumpsum", "principal")} min={1000} max={50000000} step={1000} />
              <SliderField label="Interest rate (yearly)" suffix="%" value={v.lumpsum.rate} onChange={set("lumpsum", "rate")} min={1} max={30} step={0.1} />
              <SliderField label="Time period" suffix="years" value={v.lumpsum.years} onChange={set("lumpsum", "years")} min={1} max={40} step={1} />
              <div>
                <p className="mb-2 text-sm font-medium">Compounding</p>
                <div role="radiogroup" aria-label="Compounding" className="flex flex-wrap gap-2">
                  {[
                    ["1", "Yearly"],
                    ["2", "Half-yearly"],
                    ["4", "Quarterly"],
                    ["12", "Monthly"],
                  ].map(([val, label]) => (
                    <label
                      key={val}
                      className="cursor-pointer rounded-full border px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground has-checked:border-brand has-checked:bg-accent has-checked:text-brand has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                    >
                      <input type="radio" name={`${name}-freq`} value={val} checked={v.lumpsum.frequency === val} onChange={() => set("lumpsum", "frequency")(val)} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setV((s) => ({ ...s, [mode]: INIT[mode] }));
              track("reset_tool", mode);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            <RotateCcw aria-hidden className="size-4" /> Reset
          </button>
        </div>

        <ResultPanel mode={mode} result={result} />
      </div>

      {result.ok && <YearTable mode={mode} rows={result.rows} />}
    </section>
  );
}

type Computed =
  | { ok: false; error: string }
  | { ok: true; headline: number; headlineLabel: string; base: number; baseLabel: string; extra: number; extraLabel: string; total: number; totalLabel: string; rows: Row[] };
type Row = { year: number; a: number; b: number; balance: number };

function compute(mode: Mode, v: typeof INIT): Computed {
  if (mode === "loan") {
    const p = validate(loanInput, v.loan);
    if (!p.ok) return p;
    const r = loanPayment(p.value);
    if (!r) return { ok: false, error: "The loan term is too short." };
    return {
      ok: true,
      headline: r.payment,
      headlineLabel: `Monthly EMI for ${r.payments} months`,
      base: p.value.principal,
      baseLabel: "Principal",
      extra: r.totalInterest,
      extraLabel: "Total interest",
      total: r.totalPaid,
      totalLabel: "Total amount paid",
      rows: r.yearly.map((y) => ({ year: y.year, a: y.principal, b: y.interest, balance: y.balance })),
    };
  }
  const p = mode === "sip" ? validate(sipInput, v.sip) : validate(lumpsumInput, v.lumpsum);
  if (!p.ok) return p;
  const r = "monthly" in p.value ? sip(p.value) : lumpsum(p.value);
  return {
    ok: true,
    headline: r.balance,
    headlineLabel: `Value after ${p.value.years} years`,
    base: r.invested,
    baseLabel: "Invested",
    extra: r.interest,
    extraLabel: "Estimated returns",
    total: r.balance,
    totalLabel: "Total value",
    rows: r.yearly.map((y) => ({ year: y.year, a: y.invested, b: y.interest, balance: y.balance })),
  };
}

function ResultPanel({ mode, result }: { mode: Mode; result: Computed }) {
  const f = useFormat();
  const [copied, setCopied] = useState(false);
  return (
    <section aria-label="Result" aria-live="polite" className="relative border-t border-border/70 bg-gradient-to-br from-primary to-[#1e3a8a] p-5 text-white sm:p-8 lg:border-t-0 lg:border-l">
      {!result.ok ? (
        <p className="rounded-xl bg-white/10 px-4 py-3 text-sm">{result.error}</p>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-blue-100">{result.headlineLabel}</p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard?.writeText(f.money(result.headline)).catch(() => {});
                track("copy_result", mode);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"
            >
              {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums break-all sm:text-5xl">{f.money(result.headline)}</p>

          <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <Donut base={result.base} extra={result.extra} />
            <dl className="w-full space-y-3 text-sm">
              <Line color="bg-sky-300" label={result.baseLabel} value={f.money(result.base)} />
              <Line color="bg-amber-300" label={result.extraLabel} value={f.money(result.extra)} />
              <Line label={result.totalLabel} value={f.money(result.total)} strong />
            </dl>
          </div>
        </>
      )}
    </section>
  );
}

function Line({ color, label, value, strong }: { color?: string; label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between gap-3", strong && "border-t border-white/15 pt-3")}>
      <dt className="flex items-center gap-2 text-blue-100">
        {color && <span aria-hidden className={cn("size-2.5 rounded-full", color)} />}
        {label}
      </dt>
      <dd className={cn("text-right tabular-nums", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}

/** Share of the total that is principal vs interest; decorative, the numbers sit beside it. */
function Donut({ base, extra }: { base: number; extra: number }) {
  const total = base + Math.max(extra, 0);
  const share = total > 0 ? Math.max(extra, 0) / total : 0;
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

function YearTable({ mode, rows }: { mode: Mode; rows: Row[] }) {
  const f = useFormat();
  const [a, b] = mode === "loan" ? ["Principal paid", "Interest paid"] : ["Invested", "Returns"];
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
              <th className="px-3 py-2 text-right font-medium">{mode === "loan" ? "Balance left" : "Value"}</th>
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
