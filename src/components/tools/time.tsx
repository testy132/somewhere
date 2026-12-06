"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorNote, Headline, NumberField, Result, SelectField, Stats, TextArea, TextField, Toggle, ToolLayout } from "@/components/tool-ui";
import {
  age, ageInput, clockDuration, convertZone, countdownInput, dateDifference, daysBetween, formatClock,
  parseHolidays, splitSeconds, timeRange, twoDates, workingDays, workingDaysInput, zoneConversion,
} from "@/lib/calc/time";
import { plural, useFormat, useLocalZone, useToday } from "@/lib/format";
import { validate } from "@/lib/validate";

// ---------------- Date difference ----------------

export function DateDifference() {
  const init = { start: "2024-01-15", end: "2026-03-20" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const today = useToday();
  const parsed = validate(twoDates, v);
  const r = parsed.ok ? dateDifference(parsed.value.start, parsed.value.end) : null;
  const ymd = r && [plural(r.years, "year"), plural(r.months, "month"), plural(r.days, "day")].join(", ");
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Since 1 Jan 2000", apply: () => setV({ start: "2000-01-01", end: today || init.end }) },
        { label: "A leap year", apply: () => setV({ start: "2024-01-01", end: "2025-01-01" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField type="date" label="Start date" value={v.start} onChange={(start) => setV({ ...v, start })} />
          <TextField type="date" label="End date" value={v.end} onChange={(end) => setV({ ...v, end })} />
        </div>
      }
      result={
        <Result copy={ymd ?? undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={r.reversed ? "The end date is before the start date, so the dates were swapped." : undefined}>{ymd}</Headline>
                <Stats
                  items={[
                    ["Total days", f.num(r.totalDays)],
                    ["Weeks", `${f.num(r.weeks)} wk ${r.weekRemainder} d`],
                    ["Total months", f.num(r.totalMonths)],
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

// ---------------- Days between ----------------

export function DaysBetween() {
  const init = { start: "2026-01-05", end: "2026-03-20", includeEnd: false };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(twoDates, v);
  const r = parsed.ok ? daysBetween(parsed.value.start, parsed.value.end, v.includeEnd) : null;
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Mon–Fri, inclusive", apply: () => setV({ start: "2026-06-01", end: "2026-06-05", includeEnd: true }) },
        { label: "Rest of 2026", apply: () => setV({ start: "2026-07-01", end: "2026-12-31", includeEnd: true }) },
      ]}
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField type="date" label="Start date" value={v.start} onChange={(start) => setV({ ...v, start })} />
            <TextField type="date" label="End date" value={v.end} onChange={(end) => setV({ ...v, end })} />
          </div>
          <Toggle label="Include end date (count both days)" checked={v.includeEnd} onChange={(includeEnd) => setV({ ...v, includeEnd })} />
        </>
      }
      result={
        <Result copy={r ? plural(r.days, "day") : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={r.reversed ? "Dates were swapped so the count is positive." : v.includeEnd ? "Both dates counted." : "End date not counted."}>{plural(r.days, "day")}</Headline>
                <Stats items={[["Weekdays", f.num(r.weekdays)], ["Weekend days", f.num(r.weekendDays)], ["Weeks", f.num(r.days / 7, 1)]]} />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Working days ----------------

export function WorkingDays() {
  const init = { start: "2026-12-21", end: "2027-01-08", holidays: "2026-12-25\n2026-12-28\n2027-01-01" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(workingDaysInput, v);
  const h = parseHolidays(v.holidays);
  const r = parsed.ok ? workingDays(parsed.value.start, parsed.value.end, h.valid) : null;
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "July 2026, US 4 July observed", apply: () => setV({ start: "2026-07-01", end: "2026-07-31", holidays: "2026-07-03" }) },
        { label: "UK Easter 2026", apply: () => setV({ start: "2026-03-30", end: "2026-04-10", holidays: "2026-04-03\n2026-04-06" }) },
      ]}
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField type="date" label="First day" value={v.start} onChange={(start) => setV({ ...v, start })} />
            <TextField type="date" label="Last day" value={v.end} onChange={(end) => setV({ ...v, end })} />
          </div>
          <TextArea label="Holidays to skip (YYYY-MM-DD, one per line)" rows={4} mono value={v.holidays} onChange={(holidays) => setV({ ...v, holidays })} />
        </>
      }
      result={
        <Result copy={r ? plural(r.workingDays, "working day") : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={`Both dates included${r.reversed ? "; dates were swapped" : ""}.`}>{plural(r.workingDays, "working day")}</Headline>
                <Stats items={[["Calendar days", f.num(r.calendarDays)], ["Weekend days", f.num(r.weekendDays)], ["Holidays on weekdays", f.num(r.holidaysExcluded)]]} />
                {h.invalid.length > 0 && <ErrorNote>Ignored {plural(h.invalid.length, "line")} that {h.invalid.length === 1 ? "is not a date" : "are not dates"}: {h.invalid.slice(0, 3).join(", ")}</ErrorNote>}
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Age ----------------

export function AgeCalculator() {
  const [birth, setBirth] = useState("1990-07-15");
  const [asOf, setAsOf] = useState("");
  const today = useToday();
  const f = useFormat();
  const on = asOf || today;
  const parsed = validate(ageInput, { birth, asOf: on });
  const r = parsed.ok ? age(parsed.value.birth, parsed.value.asOf) : null;
  const text = r ? `${plural(r.years, "year")}, ${plural(r.months, "month")}, ${plural(r.days, "day")}` : undefined;
  return (
    <ToolLayout
      split
      onReset={() => {
        setBirth("1990-07-15");
        setAsOf("");
      }}
      examples={[
        { label: "Born 29 Feb 2004", apply: () => setBirth("2004-02-29") },
        { label: "Born 1 Jan 1970", apply: () => setBirth("1970-01-01") },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField type="date" label="Date of birth" value={birth} onChange={setBirth} />
          <TextField type="date" label="Age on" hint="Defaults to today." value={on} onChange={setAsOf} />
        </div>
      }
      result={
        <Result copy={text}>
          {!on ? null : !parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : !r ? (
            <ErrorNote>The date of birth is after the “Age on” date.</ErrorNote>
          ) : (
            <>
              <Headline sub={text}>{plural(r.years, "year")} old</Headline>
              <Stats
                items={[
                  ["Total months", f.num(r.totalMonths)],
                  ["Total days", f.num(r.totalDays)],
                  ["Next birthday", r.isBirthday ? "Today 🎉" : `in ${plural(r.daysToNextBirthday, "day")}`],
                ]}
              />
              {!r.isBirthday && <p className="text-sm text-muted-foreground">Turns {r.nextAge} on {f.date(r.nextBirthday)}.</p>}
            </>
          )}
        </Result>
      }
    />
  );
}

// ---------------- Time duration ----------------

export function TimeDuration() {
  const init = { start: "09:15", end: "17:45" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const parsed = validate(timeRange, v);
  const r = parsed.ok ? clockDuration(parsed.value.start, parsed.value.end) : null;
  const s = r && splitSeconds(r.seconds);
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "Night shift 22:00–06:30", apply: () => setV({ start: "22:00", end: "06:30" }) },
        { label: "Lunch 12:10–13:05", apply: () => setV({ start: "12:10", end: "13:05" }) },
      ]}
      inputs={
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField type="time" step={60} label="Start time" value={v.start} onChange={(start) => setV({ ...v, start })} />
          <TextField type="time" step={60} label="End time" value={v.end} onChange={(end) => setV({ ...v, end })} />
        </div>
      }
      result={
        <Result copy={s ? `${s.hours} h ${s.minutes} min` : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r &&
            s && (
              <>
                <Headline sub={r.overnight ? "Ends the next day (crosses midnight)." : undefined}>
                  {s.hours} h {s.minutes} min{s.seconds ? ` ${s.seconds} s` : ""}
                </Headline>
                <Stats items={[["Decimal hours", f.num(r.seconds / 3600, 2)], ["Minutes", f.num(r.seconds / 60, 0)], ["Seconds", f.num(r.seconds)]]} />
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Time zones ----------------

let zoneCache: string[] | null = null;
function allZones() {
  if (!zoneCache) {
    const list = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
    zoneCache = list.includes("UTC") ? list : ["UTC", ...list];
  }
  return zoneCache;
}
const noSubscribe = () => () => {};

/**
 * Zone options. The server renders only the selected zones, because Node's and
 * the browser's zone lists can differ; the full list appears after hydration.
 */
export function useZoneOptions(selected: string[]) {
  const local = useLocalZone();
  const zones = useSyncExternalStore(noSubscribe, allZones, () => null);
  const list = zones ?? [];
  return [...new Set([...list, ...selected])].map((z): [string, string] => [z, `${z.replace(/_/g, " ")}${z === local ? " (your time zone)" : ""}`]);
}

export function TimeZoneConverter() {
  const init = { dateTime: "2026-07-01T09:00", from: "America/New_York", to: "Europe/London" };
  const [v, setV] = useState(init);
  const f = useFormat();
  const zones = useZoneOptions([v.from, v.to]);
  const parsed = validate(zoneConversion, v);
  const r = parsed.ok ? convertZone(v.dateTime, v.from, v.to) : null;
  const shift = r?.dayShift ? ` (${r.dayShift > 0 ? "next" : "previous"} day)` : "";
  return (
    <ToolLayout
      split
      onReset={() => setV(init)}
      examples={[
        { label: "London → Sydney", apply: () => setV({ dateTime: "2026-11-02T17:00", from: "Europe/London", to: "Australia/Sydney" }) },
        { label: "Toronto → Los Angeles", apply: () => setV({ dateTime: "2026-03-10T08:30", from: "America/Toronto", to: "America/Los_Angeles" }) },
        { label: "Swap zones", apply: () => setV({ ...v, from: v.to, to: v.from }) },
      ]}
      inputs={
        <>
          <TextField type="datetime-local" label="Date and time" value={v.dateTime} onChange={(dateTime) => setV({ ...v, dateTime })} />
          <SelectField label="From time zone" value={v.from} onChange={(from) => setV({ ...v, from })} options={zones} />
          <SelectField label="To time zone" value={v.to} onChange={(to) => setV({ ...v, to })} options={zones} />
        </>
      }
      result={
        <Result copy={r ? `${f.wall(r.toWall)} ${v.to.replace(/_/g, " ")}` : undefined}>
          {!parsed.ok ? (
            <ErrorNote>{parsed.error}</ErrorNote>
          ) : (
            r && (
              <>
                <Headline sub={`${v.to.replace(/_/g, " ")} · ${r.toOffset}${shift}`}>{f.wall(r.toWall)}</Headline>
                <Stats items={[["From", `${f.wall(r.adjusted ?? v.dateTime)}`], ["From offset", r.fromOffset], ["To offset", r.toOffset]]} />
                {r.adjusted && <ErrorNote>That time does not exist in {v.from.replace(/_/g, " ")} because the clocks go forward. It was converted as {f.wall(r.adjusted)}.</ErrorNote>}
              </>
            )
          )}
        </Result>
      }
    />
  );
}

// ---------------- Countdown ----------------

let audio: AudioContext | null = null;
function chime() {
  try {
    audio ??= new AudioContext();
    for (const [i, freq] of [880, 660, 880].entries()) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      const t = audio.currentTime + i * 0.25;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.25, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.23);
    }
  } catch {
    // no audio available: the on-screen message still shows
  }
}

export function CountdownTimer() {
  const [hms, setHms] = useState({ h: "0", m: "5", s: "0" });
  const [endAt, setEndAt] = useState<number | null>(null); // running
  const [pausedLeft, setPausedLeft] = useState<number | null>(null); // paused
  const [done, setDone] = useState(false);
  const [now, setNow] = useState(0);
  const parsed = validate(countdownInput, { hours: Number(hms.h || 0), minutes: Number(hms.m || 0), seconds: Number(hms.s || 0) });
  const left = endAt !== null ? Math.max(0, endAt - now) : (pausedLeft ?? (parsed.ok ? parsed.value : 0));
  const title = useRef("");

  // Compare against the clock instead of counting ticks, so a throttled background tab stays accurate.
  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => {
      const t = performance.now();
      setNow(t);
      if (t >= endAt) {
        chime();
        setEndAt(null);
        setPausedLeft(null);
        setDone(true);
      }
    }, 100);
    return () => clearInterval(id);
  }, [endAt]);

  useEffect(() => {
    title.current ||= document.title;
    document.title = endAt !== null ? `${formatClock(left)} · Countdown` : done ? "Time's up! · Countdown" : title.current;
  }, [left, endAt, done]);
  useEffect(() => () => void (document.title = title.current || document.title), []);

  const start = () => {
    if (!parsed.ok && pausedLeft === null) return;
    audio ??= typeof AudioContext !== "undefined" ? new AudioContext() : null; // unlock audio on a user gesture
    const t = performance.now();
    setDone(false);
    setNow(t);
    setEndAt(t + (pausedLeft ?? (parsed.ok ? parsed.value : 0)));
    setPausedLeft(null);
  };
  const pause = () => {
    setPausedLeft(left);
    setEndAt(null);
  };
  const reset = () => {
    setEndAt(null);
    setPausedLeft(null);
    setDone(false);
  };
  const editing = endAt === null && pausedLeft === null;
  const set = (key: "h" | "m" | "s") => (val: string) => {
    reset();
    setHms({ ...hms, [key]: val.replace(/\D/g, "").slice(0, 2) });
  };
  const preset = (m: number) => () => {
    reset();
    setHms({ h: String(Math.floor(m / 60)), m: String(m % 60), s: "0" });
  };

  return (
    <ToolLayout
      split
      onReset={() => {
        reset();
        setHms({ h: "0", m: "5", s: "0" });
      }}
      examples={[
        { label: "1 min", apply: preset(1) },
        { label: "10 min", apply: preset(10) },
        { label: "25 min (focus)", apply: preset(25) },
        { label: "1 hour", apply: preset(60) },
      ]}
      inputs={
        <div className="grid grid-cols-3 gap-3">
          <NumberField label="Hours" inputMode="numeric" value={hms.h} onChange={set("h")} disabled={!editing} />
          <NumberField label="Minutes" inputMode="numeric" value={hms.m} onChange={set("m")} disabled={!editing} />
          <NumberField label="Seconds" inputMode="numeric" value={hms.s} onChange={set("s")} disabled={!editing} />
        </div>
      }
      result={
        <Result title="Timer">
          <p className="font-mono text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl" aria-live="off">
            {formatClock(left)}
          </p>
          {done && <p className="text-lg font-semibold text-brand">Time&apos;s up!</p>}
          {editing && !parsed.ok && <ErrorNote>{parsed.error === "Set a time longer than zero." ? parsed.error : "Use up to 99 hours, 59 minutes and 59 seconds."}</ErrorNote>}
          <div className="flex gap-2">
            {endAt === null ? (
              <Button size="lg" onClick={start} disabled={editing && !parsed.ok}>
                <Play aria-hidden /> {pausedLeft !== null ? "Resume" : "Start"}
              </Button>
            ) : (
              <Button size="lg" onClick={pause}>
                <Pause aria-hidden /> Pause
              </Button>
            )}
            <Button size="lg" variant="outline" onClick={reset} disabled={editing && !done}>
              <RotateCcw aria-hidden /> Reset timer
            </Button>
          </div>
        </Result>
      }
    />
  );
}

// ---------------- Stopwatch ----------------

export function Stopwatch() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [banked, setBanked] = useState(0); // ms from earlier runs
  const [laps, setLaps] = useState<number[]>([]); // cumulative times
  const [now, setNow] = useState(0);
  // performance.now() is monotonic, so changing the system clock cannot break the timing
  useEffect(() => {
    if (startedAt === null) return;
    const id = setInterval(() => setNow(performance.now()), 33);
    return () => clearInterval(id);
  }, [startedAt]);
  const elapsed = banked + (startedAt !== null ? Math.max(0, now - startedAt) : 0);
  const perfNow = () => performance.now();
  const begin = () => {
    const t = perfNow();
    setNow(t);
    setStartedAt(t);
  };

  const lapText = laps.map((t, i) => `Lap ${i + 1}\t${formatClock(t - (laps[i - 1] ?? 0), true)}\t${formatClock(t, true)}`).join("\n");
  return (
    <ToolLayout
      split
      inputs={
        <div className="space-y-4">
          <p className="font-mono text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl" role="timer" aria-live="off">
            {formatClock(elapsed, true)}
          </p>
          <div className="flex flex-wrap gap-2">
            {startedAt === null ? (
              <Button size="lg" onClick={begin}>
                <Play aria-hidden /> {banked ? "Resume" : "Start"}
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => {
                  setBanked(banked + perfNow() - startedAt);
                  setStartedAt(null);
                }}
              >
                <Pause aria-hidden /> Stop
              </Button>
            )}
            <Button size="lg" variant="outline" disabled={startedAt === null} onClick={() => setLaps([...laps, banked + perfNow() - startedAt!])}>
              <Flag aria-hidden /> Lap
            </Button>
            <Button
              size="lg"
              variant="outline"
              disabled={startedAt !== null || (!banked && !laps.length)}
              onClick={() => {
                setBanked(0);
                setLaps([]);
              }}
            >
              <RotateCcw aria-hidden /> Reset
            </Button>
          </div>
        </div>
      }
      result={
        <Result title="Laps" copy={lapText}>
          {laps.length === 0 ? (
            <p className="text-sm text-muted-foreground">Press Lap while running to record split times.</p>
          ) : (
            <table className="w-full text-sm tabular-nums">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1 font-medium">Lap</th>
                  <th className="py-1 font-medium">Lap time</th>
                  <th className="py-1 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {laps.map((t, i) => (
                  <tr key={i} className="border-t">
                    <td className="py-1.5">{i + 1}</td>
                    <td>{formatClock(t - (laps[i - 1] ?? 0), true)}</td>
                    <td>{formatClock(t, true)}</td>
                  </tr>
                )).reverse()}
              </tbody>
            </table>
          )}
        </Result>
      }
    />
  );
}
