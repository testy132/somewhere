"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorNote, Headline, NumberField, Result, Segmented, SelectField, Stats, TextField, ToolLayout } from "@/components/tool-ui";
import { useZoneOptions } from "@/components/tools/time";
import { meetingTimes, zoneConversion } from "@/lib/calc/time";
import { billable, billableInput, overtime, overtimeInput, payBreakdown, payInput, shiftInput, shiftMinutes } from "@/lib/calc/work";
import { useFormat } from "@/lib/format";
import { validate } from "@/lib/validate";
import { cn } from "@/lib/utils";

// ---------------- Hours worked ----------------

type Shift = { id: number; start: string; end: string; breakMinutes: string };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekOf = (start: string, end: string, brk: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: i, start, end, breakMinutes: brk }));

export function HoursWorked() {
  const init = weekOf("09:00", "17:30", "30", 5);
  const [rows, setRows] = useState<Shift[]>(init);
  const f = useFormat();
  const results = rows.map((r) => {
    const v = validate(shiftInput, r);
    if (!v.ok) return { error: v.error };
    const m = shiftMinutes(v.value.start, v.value.end, v.value.breakMinutes);
    return m.ok ? { minutes: m.minutes, overnight: m.overnight } : { error: m.error };
  });
  const firstError = results.findIndex((r) => "error" in r);
  const total = results.reduce((sum, r) => sum + ("minutes" in r ? r.minutes! : 0), 0);
  const update = (id: number, patch: Partial<Shift>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const label = (i: number) => (rows.length <= 7 ? DAYS[i] : `Shift ${i + 1}`);

  return (
    <ToolLayout
      onReset={() => setRows(init)}
      examples={[
        { label: "4 × 10-hour days", apply: () => setRows(weekOf("07:00", "17:30", "30", 4)) },
        { label: "Night shifts", apply: () => setRows(weekOf("22:00", "06:00", "45", 3)) },
      ]}
      inputs={
        <div className="space-y-3">
          {rows.map((r, i) => (
            <fieldset key={r.id} className="grid grid-cols-2 items-end gap-2 border-b pb-3 sm:grid-cols-[3rem_1fr_1fr_6rem_2rem] sm:gap-3 sm:border-0 sm:pb-0">
              <legend className="mb-1 text-sm font-medium text-muted-foreground sm:sr-only">{label(i)}</legend>
              <span className="hidden pb-2.5 text-sm font-medium text-muted-foreground sm:block" aria-hidden>
                {label(i)}
              </span>
              <TextField type="time" label="Start" value={r.start} onChange={(start) => update(r.id, { start })} />
              <TextField type="time" label="End" value={r.end} onChange={(end) => update(r.id, { end })} />
              <NumberField label="Break (min)" value={r.breakMinutes} onChange={(breakMinutes) => update(r.id, { breakMinutes })} />
              <Button variant="ghost" size="icon" className="mb-1 justify-self-end sm:justify-self-auto" aria-label={`Remove ${label(i)}`} disabled={rows.length === 1} onClick={() => setRows(rows.filter((x) => x.id !== r.id))}>
                <X aria-hidden />
              </Button>
            </fieldset>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={rows.length >= 31}
            onClick={() => setRows([...rows, { ...rows[rows.length - 1], id: Math.max(...rows.map((r) => r.id)) + 1 }])}
          >
            <Plus aria-hidden /> Add shift
          </Button>
        </div>
      }
      result={
        <Result copy={`${f.hm(total)} (${f.num(total / 60, 2)} hours)`}>
          {firstError >= 0 && <ErrorNote>{label(firstError)}: {(results[firstError] as { error: string }).error}</ErrorNote>}
          <Headline sub={`${f.num(total / 60, 2)} decimal hours across ${rows.length} shift${rows.length === 1 ? "" : "s"}${firstError >= 0 ? ", not counting shifts with errors" : ""}`}>{f.hm(total)}</Headline>
          <Stats
            items={[
              ["Average per shift", f.hm(total / Math.max(1, results.filter((r) => "minutes" in r).length))],
              ["Overnight shifts", f.num(results.filter((r) => "overnight" in r && r.overnight).length)],
              ["Over 40 hours", total > 2400 ? f.hm(total - 2400) : "None"],
            ]}
          />
        </Result>
      }
    />
  );
}

// ---------------- Overtime ----------------

export function OvertimeCalculator() {
  const init = { hours: "46", rate: "22.50", threshold: "40", multiplier: "1.5" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(overtimeInput, v);
  const r = parsed.ok ? overtime(parsed.value) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "50 h at 18/h", apply: () => setV({ ...init, hours: "50", rate: "18" }) },
        { label: "Double time", apply: () => setV({ ...v, multiplier: "2" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Hours worked this week" value={v.hours} onChange={set("hours")} />
          <NumberField label="Hourly rate" value={v.rate} onChange={set("rate")} />
          <NumberField label="Overtime after (hours)" hint="40 is the US federal weekly threshold." value={v.threshold} onChange={set("threshold")} />
          <NumberField label="Overtime multiplier" hint="1.5 is time and a half." value={v.multiplier} onChange={set("multiplier")} />
        </div>
      }
      result={
        <Result copy={r ? f.money(r.totalPay) : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub="Gross pay before tax">{f.money(r.totalPay)}</Headline>
                <Stats
                  items={[
                    ["Regular pay", `${f.money(r.regularPay)}`],
                    ["Overtime pay", `${f.money(r.overtimePay)}`],
                    ["Overtime rate", `${f.money(r.overtimeRate)}/h`],
                    ["Regular hours", f.num(r.regularHours)],
                    ["Overtime hours", f.num(r.overtimeHours)],
                  ]}
                />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Hourly pay ----------------

export function HourlyPay() {
  const init = { amount: "25", period: "hour" as "hour" | "year", hoursPerWeek: "40", weeksPerYear: "52", daysPerWeek: "5" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(payInput, v);
  const r = parsed.ok ? payBreakdown(parsed.value) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Salary 65,000", apply: () => setV({ ...init, amount: "65000", period: "year" }) },
        { label: "Part-time 20 h", apply: () => setV({ ...init, amount: "16", hoursPerWeek: "20", daysPerWeek: "4" }) },
      ]}
      inputs={
        <>
          <Segmented label="I am entering" value={v.period} onChange={(period) => setV({ ...v, period })} options={[["hour", "Hourly rate"], ["year", "Annual salary"]]} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label={v.period === "hour" ? "Hourly rate" : "Annual salary"} value={v.amount} onChange={set("amount")} />
            <NumberField label="Hours per week" value={v.hoursPerWeek} onChange={set("hoursPerWeek")} />
            <NumberField label="Paid weeks per year" hint="52, or fewer for unpaid leave." value={v.weeksPerYear} onChange={set("weeksPerYear")} />
            <NumberField label="Days per week" value={v.daysPerWeek} onChange={set("daysPerWeek")} />
          </div>
        </>
      }
      result={
        <Result copy={r ? `Hourly ${f.money(r.hourly)}, annual ${f.money(r.annual)}` : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub="Gross, before tax">{v.period === "hour" ? `${f.money(r.annual)} a year` : `${f.money(r.hourly)} an hour`}</Headline>
                <Stats
                  items={[
                    ["Hourly", f.money(r.hourly)],
                    ["Daily", f.money(r.daily)],
                    ["Weekly", f.money(r.weekly)],
                    ["Biweekly", f.money(r.biweekly)],
                    ["Monthly", f.money(r.monthly)],
                    ["Annual", f.money(r.annual)],
                  ]}
                />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Billable hours ----------------

export function BillableHours() {
  const init = { totalHours: "160", billableHours: "118", rate: "95", targetPct: "80" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(billableInput, v);
  const r = parsed.ok ? billable(parsed.value) : null;
  const set = (k: keyof typeof init) => (val: string) => setV({ ...v, [k]: val });
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Freelancer week", apply: () => setV({ totalHours: "45", billableHours: "28", rate: "120", targetPct: "70" }) },
        { label: "Team of 5, month", apply: () => setV({ totalHours: "800", billableHours: "610", rate: "150", targetPct: "80" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField label="Total hours worked" value={v.totalHours} onChange={set("totalHours")} />
          <NumberField label="Billable hours" value={v.billableHours} onChange={set("billableHours")} />
          <NumberField label="Billing rate per hour" value={v.rate} onChange={set("rate")} />
          <NumberField label="Target utilization (%)" value={v.targetPct} onChange={set("targetPct")} />
        </div>
      }
      result={
        <Result copy={r?.ok ? `${f.money(r.revenue)} billable, ${f.pct(r.utilization, 1)} utilization` : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r &&
            (!r.ok ? (
              <ErrorNote>{r.error}</ErrorNote>
            ) : (
              <>
                <Headline sub="Billable revenue">{f.money(r.revenue)}</Headline>
                <Stats
                  items={[
                    ["Utilization", f.pct(r.utilization, 1)],
                    ["Effective rate", `${f.money(r.effectiveRate)}/h`],
                    ["Non-billable hours", f.num(r.nonBillableHours)],
                    ["Hours to target", r.hoursToTarget ? f.num(r.hoursToTarget) : "Target met"],
                  ]}
                />
              </>
            ))
          )}
        </Result>
      }
    />
  );
}

// ---------------- Meeting planner ----------------

const FIT = {
  work: ["Working hours", "bg-emerald-50 text-emerald-800 border-emerald-200"],
  edge: ["Early or late", "bg-amber-50 text-amber-900 border-amber-200"],
  off: ["Outside hours", "bg-muted text-muted-foreground"],
} as const;

export function MeetingPlanner() {
  const init = { dateTime: "2026-03-17T10:00", base: "America/New_York", duration: "60", people: ["Europe/London", "America/Los_Angeles", "Australia/Sydney"] };
  const [v, setV] = useState(init);
  const [adding, setAdding] = useState("Asia/Kolkata");
  const f = useFormat();
  const zones = useZoneOptions([v.base, adding, ...v.people]);
  const parsed = validate(zoneConversion, { dateTime: v.dateTime, from: v.base, to: v.base });
  const rows = parsed.ok ? meetingTimes(v.dateTime, v.base, [v.base, ...v.people.filter((p) => p !== v.base)], Number(v.duration)) : [];
  const copy = rows.map((r) => `${r.zone.replace(/_/g, " ")}: ${f.wall(r.startWall)} (${r.offset})`).join("\n");
  const inHours = rows.filter((r) => r.fit === "work").length;

  return (
    <ToolLayout
      onReset={() => setV(init)}
      examples={[
        { label: "US + UK morning", apply: () => setV({ ...init, dateTime: "2026-06-10T09:30", people: ["Europe/London", "America/Chicago"] }) },
        { label: "UK + Australia", apply: () => setV({ ...init, base: "Europe/London", dateTime: "2026-05-12T08:00", people: ["Australia/Sydney", "Australia/Perth"] }) },
      ]}
      inputs={
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_8rem]">
            <TextField type="datetime-local" label="Meeting starts" value={v.dateTime} onChange={(dateTime) => setV({ ...v, dateTime })} />
            <SelectField label="Your time zone" value={v.base} onChange={(base) => setV({ ...v, base })} options={zones} />
            <SelectField label="Length" value={v.duration} onChange={(duration) => setV({ ...v, duration })} options={[["15", "15 min"], ["30", "30 min"], ["45", "45 min"], ["60", "1 hour"], ["90", "1.5 hours"], ["120", "2 hours"]]} />
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <SelectField label="Add a participant's time zone" value={adding} onChange={setAdding} options={zones} />
            </div>
            <Button variant="outline" className="h-10" disabled={v.people.length >= 12 || v.people.includes(adding) || adding === v.base} onClick={() => setV({ ...v, people: [...v.people, adding] })}>
              <Plus aria-hidden /> Add
            </Button>
          </div>
        </div>
      }
      result={
        <Result copy={copy}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            <>
              <Headline sub="Green is 9:00–17:00 on a weekday in that zone.">{`${inHours} of ${rows.length} in working hours`}</Headline>
              <ul className="divide-y rounded-lg border bg-card">
                {rows.map((r, i) => (
                  <li key={r.zone} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2.5 text-sm">
                    <span className="min-w-40 flex-1 font-medium">
                      {r.zone.replace(/_/g, " ")} {i === 0 && <span className="text-muted-foreground">(you)</span>}
                    </span>
                    <span className="tabular-nums">
                      {f.wall(r.startWall)} – {r.endWall.slice(11)}
                      {r.dayShift !== 0 && <span className="text-muted-foreground"> ({r.dayShift > 0 ? "+" : ""}{r.dayShift} day)</span>}
                    </span>
                    <span className="w-24 text-muted-foreground tabular-nums">{r.offset}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-xs font-medium", FIT[r.fit][1])}>{FIT[r.fit][0]}</span>
                    {i > 0 && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${r.zone}`} onClick={() => setV({ ...v, people: v.people.filter((p) => p !== r.zone) })}>
                        <X aria-hidden />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Result>
      }
    />
  );
}
