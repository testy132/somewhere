"use client";

import { useState } from "react";
import { ErrorNote, Headline, NumberField, Result, Segmented, SelectField, Stats, ToolLayout } from "@/components/tool-ui";
import {
  compound, compoundInput, discount, discountInput, loanInput, loanPayment, margin, marginInput,
  percentChange, percentInput, percentOf, priceForMargin, whatPercent,
} from "@/lib/calc/finance";
import { evaluate } from "@/lib/calc/expression";
import { useFormat } from "@/lib/format";
import { cn } from "@/lib/utils";
import { num, validate } from "@/lib/validate";

// ---------------- Percentage ----------------

type PctMode = "of" | "what" | "change";
const PCT_LABELS: Record<PctMode, [string, string]> = {
  of: ["Percent (%)", "Of the number"],
  what: ["Value", "Total"],
  change: ["From", "To"],
};

export function PercentageCalculator() {
  const init = { mode: "of" as PctMode, a: "15", b: "80" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(percentInput, v);
  let answer: string | null = null;
  let formula = "";
  if (parsed.ok) {
    const { a, b } = parsed.value;
    if (v.mode === "of") {
      answer = f.num(percentOf(a, b), 6);
      formula = `${f.num(a, 6)}% × ${f.num(b, 6)} = ${answer}`;
    } else if (v.mode === "what") {
      const p = whatPercent(a, b);
      answer = p === null ? null : f.pct(p, 4);
      formula = p === null ? "" : `${f.num(a, 6)} ÷ ${f.num(b, 6)} × 100 = ${answer}`;
    } else {
      const p = percentChange(a, b);
      answer = p === null ? null : `${p > 0 ? "+" : ""}${f.pct(p, 4)}`;
      formula = p === null ? "" : `(${f.num(b, 6)} − ${f.num(a, 6)}) ÷ |${f.num(a, 6)}| × 100 = ${answer} (${p >= 0 ? "increase" : "decrease"})`;
    }
  }
  const [la, lb] = PCT_LABELS[v.mode];
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "20% of 250", apply: () => setV({ mode: "of", a: "20", b: "250" }) },
        { label: "45 of 60 is ?%", apply: () => setV({ mode: "what", a: "45", b: "60" }) },
        { label: "1,200 → 1,500", apply: () => setV({ mode: "change", a: "1200", b: "1500" }) },
      ]}
      inputs={
        <>
          <Segmented
            label="Question"
            value={v.mode}
            onChange={(mode) => setV({ ...v, mode })}
            options={[["of", "X% of Y"], ["what", "X is what % of Y"], ["change", "% change"]]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label={la} value={v.a} onChange={(a) => setV({ ...v, a })} />
            <NumberField label={lb} value={v.b} onChange={(b) => setV({ ...v, b })} />
          </div>
        </>
      }
      result={
        <Result copy={answer ?? undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error.replace("First value", la).replace("Second value", lb)}</ErrorNote>
          ) : answer === null ? (
            <ErrorNote>{v.mode === "what" ? "The total cannot be zero." : "Percentage change from zero is undefined."}</ErrorNote>
          ) : (
            <>
              <Headline>{answer}</Headline>
              <p className="font-mono text-sm text-muted-foreground">{formula}</p>
            </>
          )}
        </Result>
      }
    />
  );
}

// ---------------- Discount ----------------

export function DiscountCalculator() {
  const init = { price: "79.99", discount: "25", tax: "0" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(discountInput, v);
  const r = parsed.ok ? discount(parsed.value) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "30% off 120 + 8.25% tax", apply: () => setV({ price: "120", discount: "30", tax: "8.25" }) },
        { label: "Half price", apply: () => setV({ ...v, discount: "50" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Original price" value={v.price} onChange={set("price")} />
          <NumberField label="Discount (%)" value={v.discount} onChange={set("discount")} />
          <NumberField label="Sales tax or VAT (%)" hint="Leave at 0 if the price already includes tax." value={v.tax} onChange={set("tax")} />
        </div>
      }
      result={
        <Result copy={r ? f.money(r.total) : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={`You save ${f.money(r.savings)}`}>{f.money(r.total)}</Headline>
                <Stats items={[["Sale price", f.money(r.salePrice)], ["Tax", f.money(r.taxAmount)], ["Savings", f.money(r.savings)]]} />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Profit margin ----------------

const targetSchema = num("Target margin", { min: 0, max: 99.99 });

export function ProfitMargin() {
  const init = { cost: "60", revenue: "100", target: "" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(marginInput, v);
  const r = parsed.ok ? margin(parsed.value) : null;
  const target = v.target.trim() ? validate(targetSchema, v.target) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Cost 14, sell 35", apply: () => setV({ ...init, cost: "14", revenue: "35" }) },
        { label: "Price for 40% margin", apply: () => setV({ ...v, target: "40" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Cost" value={v.cost} onChange={set("cost")} />
          <NumberField label="Selling price" value={v.revenue} onChange={set("revenue")} />
          <NumberField label="Target margin (%) — optional" hint="Finds the price you need." value={v.target} onChange={set("target")} />
        </div>
      }
      result={
        <Result copy={r?.marginPct != null ? `Margin ${f.pct(r.marginPct, 2)}, markup ${r.markupPct == null ? "n/a" : f.pct(r.markupPct, 2)}` : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={r.profit < 0 ? "This sells at a loss." : "Gross margin"}>{r.marginPct == null ? "—" : f.pct(r.marginPct, 2)}</Headline>
                <Stats
                  items={[
                    ["Profit", f.money(r.profit)],
                    ["Markup", r.markupPct == null ? "n/a (zero cost)" : f.pct(r.markupPct, 2)],
                    ["Margin", r.marginPct == null ? "n/a (zero price)" : f.pct(r.marginPct, 2)],
                  ]}
                />
                {target &&
                  (target.ok ? (
                    <p className="text-sm">
                      For a {f.pct(target.value)} margin, sell at <strong>{f.money(priceForMargin(parsed.value.cost, target.value)!)}</strong>.
                    </p>
                  ) : (
                    <ErrorNote>{target.error}</ErrorNote>
                  ))}
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Compound interest ----------------

export function CompoundInterest() {
  const init = { principal: "10000", rate: "5", years: "10", frequency: "12", monthly: "200" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(compoundInput, v);
  const r = parsed.ok ? compound(parsed.value) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Retirement: 500/mo for 30 y", apply: () => setV({ principal: "5000", rate: "7", years: "30", frequency: "12", monthly: "500" }) },
        { label: "Lump sum only", apply: () => setV({ ...v, monthly: "0" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Starting amount" value={v.principal} onChange={set("principal")} />
          <NumberField label="Annual interest rate (%)" value={v.rate} onChange={set("rate")} />
          <NumberField label="Years" value={v.years} onChange={set("years")} />
          <SelectField
            label="Compounding"
            value={v.frequency}
            onChange={set("frequency")}
            options={[["1", "Yearly"], ["2", "Half-yearly"], ["4", "Quarterly"], ["12", "Monthly"], ["365", "Daily"]]}
          />
          <NumberField label="Monthly contribution" value={v.monthly} onChange={set("monthly")} />
        </div>
      }
      result={
        <Result copy={r ? f.money(r.balance) : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={`Balance after ${f.num(parsed.value.years)} years`}>{f.money(r.balance)}</Headline>
                <Stats items={[["You put in", f.money(r.contributions)], ["Interest earned", f.money(r.interest)]]} />
                <details className="rounded-lg border bg-card">
                  <summary className="cursor-pointer px-3 py-2 text-sm font-medium">Year-by-year</summary>
                  <div className="max-h-72 overflow-auto">
                    <table className="w-full text-xs tabular-nums sm:text-sm">
                      <thead className="sticky top-0 bg-card text-left text-muted-foreground">
                        <tr>
                          <th className="px-2 py-1.5 font-medium sm:px-3">Year</th>
                          <th className="hidden px-3 py-1.5 font-medium sm:table-cell">Paid in</th>
                          <th className="px-2 py-1.5 font-medium sm:px-3">Interest</th>
                          <th className="px-2 py-1.5 font-medium sm:px-3">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.yearly.map((y) => (
                          <tr key={y.year} className="border-t">
                            <td className="px-2 py-1.5 sm:px-3">{y.year}</td>
                            <td className="hidden px-3 sm:table-cell">{f.money(y.contributions)}</td>
                            <td className="px-2 sm:px-3">{f.money(y.interest)}</td>
                            <td className="px-2 sm:px-3">{f.money(y.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Loan payment ----------------

export function LoanPayment() {
  const init = { principal: "25000", rate: "6.9", years: "5" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(loanInput, v);
  const r = parsed.ok ? loanPayment(parsed.value) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Mortgage 350k, 30 y", apply: () => setV({ principal: "350000", rate: "6.5", years: "30" }) },
        { label: "0% finance", apply: () => setV({ principal: "1200", rate: "0", years: "1" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Loan amount" value={v.principal} onChange={set("principal")} />
          <NumberField label="Annual interest rate (%)" value={v.rate} onChange={set("rate")} />
          <NumberField label="Term (years)" hint="Use decimals for months, e.g. 2.5." value={v.years} onChange={set("years")} />
        </div>
      }
      result={
        <Result copy={r ? f.money(r.payment) : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : !r ? (
            <ErrorNote>The term must be at least one month.</ErrorNote>
          ) : (
            <>
              <Headline sub={`per month for ${r.payments} months`}>{f.money(r.payment)}</Headline>
              <Stats items={[["Total repaid", f.money(r.totalPaid)], ["Total interest", f.money(r.totalInterest)], ["Payments", f.num(r.payments)]]} />
            </>
          )}
        </Result>
      }
    />
  );
}

// ---------------- All-in-one calculator ----------------

type Entry = { expr: string; value: number };

function show(n: number, f: ReturnType<typeof useFormat>) {
  if (n !== 0 && (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-9)) return n.toExponential(8).replace(/\.?0+e/, "e");
  return f.num(n, 10);
}

const SCI_KEYS: [label: string, insert: string, aria?: string][] = [
  ["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["√", "√", "square root"], ["x²", "^2", "squared"],
  ["sin⁻¹", "asin(", "inverse sine"], ["cos⁻¹", "acos(", "inverse cosine"], ["tan⁻¹", "atan(", "inverse tangent"], ["∛", "cbrt(", "cube root"], ["xʸ", "^", "power"],
  ["ln", "ln("], ["log", "log("], ["e", "e"], ["π", "π", "pi"], ["n!", "!", "factorial"],
  ["(", "("], [")", ")"], ["EXP", "×10^", "times ten to the power"], ["Ans", "ans", "previous answer"], ["|x|", "abs(", "absolute value"],
];

const BASIC_KEYS: [label: string, action: string, kind: "num" | "op" | "fn" | "eq", aria?: string][] = [
  ["AC", "clear", "fn", "clear all"], ["⌫", "back", "fn", "delete"], ["%", "%", "fn", "percent"], ["÷", "÷", "op", "divide"],
  ["7", "7", "num"], ["8", "8", "num"], ["9", "9", "num"], ["×", "×", "op", "multiply"],
  ["4", "4", "num"], ["5", "5", "num"], ["6", "6", "num"], ["−", "−", "op", "minus"],
  ["1", "1", "num"], ["2", "2", "num"], ["3", "3", "num"], ["+", "+", "op", "plus"],
  ["±", "negate", "fn", "change sign"], ["0", "0", "num"], [".", ".", "num", "decimal point"], ["=", "equals", "eq", "equals"],
];

const KEY_STYLE = {
  num: "bg-card text-foreground hover:bg-muted border",
  op: "bg-accent text-accent-foreground hover:bg-blue-100 border border-blue-100 text-xl",
  fn: "bg-secondary text-secondary-foreground hover:bg-slate-200",
  eq: "bg-brand text-white hover:bg-blue-700 shadow-sm shadow-blue-600/30",
};

export function AllInOneCalculator() {
  const [expr, setExpr] = useState("");
  const [angle, setAngle] = useState<"deg" | "rad">("deg");
  const [sci, setSci] = useState(true);
  const [history, setHistory] = useState<Entry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const f = useFormat();
  const ans = history[0]?.value ?? 0;
  const live = expr.trim() ? evaluate(expr, angle, ans) : null;

  const equals = () => {
    const r = evaluate(expr, angle, ans);
    if (!r.ok) return setError(r.error);
    setHistory([{ expr, value: r.value }, ...history].slice(0, 30));
    setExpr(String(r.value));
    setError(null);
  };
  const press = (action: string) => {
    setError(null);
    if (action === "clear") setExpr("");
    else if (action === "back") setExpr(expr.slice(0, -1));
    else if (action === "negate") setExpr(expr.trim() ? `-(${expr})` : "-");
    else if (action === "equals") equals();
    else setExpr(expr + action);
  };

  return (
    <ToolLayout
      split
      onReset={() => {
        setExpr("");
        setHistory([]);
        setError(null);
      }}
      examples={[
        { label: "Monthly interest: 250000 × 6.5% ÷ 12", apply: () => setExpr("250000 × 6.5% ÷ 12") },
        { label: "sin 30 + cos 60", apply: () => (setAngle("deg"), setExpr("sin(30) + cos(60)")) },
        { label: "Combinations: 10! ÷ (3! × 7!)", apply: () => setExpr("10! ÷ (3! × 7!)") },
      ]}
      inputs={
        <div className="space-y-4">
          <div className="rounded-xl bg-gradient-to-br from-[#172B4D] to-[#1e3a6e] p-4 text-white shadow-inner">
            <div className="flex items-center justify-between text-xs text-blue-200">
              <span>{angle === "deg" ? "DEG" : "RAD"}</span>
              {history[0] && <span className="truncate pl-4">Ans = {show(history[0].value, f)}</span>}
            </div>
            <label htmlFor="calc-expr" className="sr-only">
              Calculation
            </label>
            <input
              id="calc-expr"
              value={expr}
              onChange={(e) => {
                setExpr(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || (e.key === "=" && !e.shiftKey)) {
                  e.preventDefault();
                  equals();
                } else if (e.key === "Escape") press("clear");
              }}
              placeholder="0"
              autoComplete="off"
              spellCheck={false}
              className="mt-2 w-full bg-transparent text-right font-mono text-2xl text-white outline-none placeholder:text-blue-200/60 sm:text-3xl"
            />
            <p className="mt-1 min-h-6 truncate text-right font-mono text-lg text-blue-100/90" aria-live="polite">
              {error ? <span className="text-sm text-rose-200">{error}</span> : live?.ok && expr !== String(live.value) ? `= ${show(live.value, f)}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented label="Angle unit" value={angle} onChange={setAngle} options={[["deg", "Degrees"], ["rad", "Radians"]]} />
            <Segmented label="Keypad" value={sci ? "sci" : "basic"} onChange={(k) => setSci(k === "sci")} options={[["basic", "Basic"], ["sci", "Scientific"]]} />
          </div>

          <div className={cn("grid gap-3", sci && "xl:grid-cols-[5fr_4fr]")}>
            {sci && (
              <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Scientific keys">
                {SCI_KEYS.map(([label, insert, aria]) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={aria}
                    onClick={() => press(insert)}
                    className="h-10 rounded-lg bg-secondary text-sm font-medium text-secondary-foreground transition hover:bg-slate-200 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95"
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Number keys">
              {BASIC_KEYS.map(([label, action, kind, aria]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={aria}
                  onClick={() => press(action)}
                  className={cn("h-12 rounded-lg text-lg font-medium transition focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95", KEY_STYLE[kind])}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      result={
        <Result title="History" copy={history[0] ? String(history[0].value) : undefined}>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Your calculations appear here. Press = or Enter to add one; click an entry to reuse its answer.</p>
          ) : (
            <ol className="max-h-[26rem] space-y-1.5 overflow-auto">
              {history.map((h, i) => (
                <li key={history.length - i}>
                  <button
                    type="button"
                    onClick={() => setExpr(String(h.value))}
                    className="w-full rounded-lg border bg-card px-3 py-2 text-right transition hover:border-brand/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <span className="block truncate font-mono text-xs text-muted-foreground">{h.expr} =</span>
                    <span className="block font-mono text-lg font-semibold tabular-nums">{show(h.value, f)}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </Result>
      }
    />
  );
}
