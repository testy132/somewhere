"use client";

import { useId, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Check, Copy, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const useToolSlug = () => usePathname().split("/").filter(Boolean).pop() ?? "";

export type Example = { label: string; apply: () => void };

/** The frame every tool uses: inputs, example/reset actions, then the result. */
export function ToolLayout({
  inputs,
  result,
  examples = [],
  onReset,
  split = false,
}: {
  inputs: ReactNode;
  result: ReactNode;
  examples?: Example[];
  onReset?: () => void;
  split?: boolean;
}) {
  const slug = useToolSlug();
  return (
    <div className="card-premium overflow-hidden rounded-2xl">
      <div aria-hidden className="h-1 bg-gradient-to-r from-brand via-indigo-500 to-sky-400" />
      <div className={cn("grid", split && "lg:grid-cols-2")}>
        <div className="min-w-0 space-y-5 p-5 sm:p-6">
          {inputs}
          {(examples.length > 0 || onReset) && (
            <div className="flex flex-wrap items-center gap-2 border-t pt-4">
              {examples.length > 0 && <span className="text-sm text-muted-foreground">Try:</span>}
              {examples.map((ex) => (
                <Button
                  key={ex.label}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    ex.apply();
                    track("use_example", slug);
                  }}
                >
                  {ex.label}
                </Button>
              ))}
              {onReset && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={() => {
                    onReset();
                    track("reset_tool", slug);
                  }}
                >
                  <RotateCcw aria-hidden /> Reset
                </Button>
              )}
            </div>
          )}
        </div>
        <div className={cn("min-w-0 border-t bg-gradient-to-br from-accent/70 via-card to-muted/50 p-5 sm:p-6", split ? "lg:border-t-0 lg:border-l" : "")}>{result}</div>
      </div>
    </div>
  );
}

/** Result region: announced to screen readers, with a copy button when there is something to copy. */
export function Result({ copy, children, title = "Result" }: { copy?: string; children: ReactNode; title?: string }) {
  const slug = useToolSlug();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(copy ?? "");
      setStatus("copied");
      track("copy_result", slug);
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  };
  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">{title}</h2>
        {copy !== undefined && (
          <Button variant="outline" size="sm" onClick={onCopy} disabled={!copy}>
            {status === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
            {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
          </Button>
        )}
      </div>
      <div aria-live="polite" className="space-y-4">
        {children}
      </div>
    </section>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{children}</p>;
}

export function Headline({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <p className="text-3xl font-semibold tracking-tight break-words text-primary tabular-nums sm:text-4xl">{children}</p>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function Stats({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-card px-3.5 py-3 shadow-[0_1px_2px_rgb(16_24_40/0.04),0_8px_20px_-14px_rgb(23_43_77/0.25)]">
          <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-gradient-to-b from-brand to-indigo-400" />
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: (id: string) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

type InputProps = Omit<React.ComponentProps<"input">, "onChange" | "value"> & { label: string; hint?: string; value: string; onChange: (v: string) => void };

export function TextField({ label, hint, value, onChange, className, ...rest }: InputProps) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} className="h-11 rounded-xl bg-card px-3.5 text-base shadow-xs sm:text-sm" {...rest} />}
    </Field>
  );
}

export const NumberField = (p: InputProps) => <TextField inputMode="decimal" autoComplete="off" {...p} />;

export function TextArea({ label, value, onChange, rows = 10, mono, placeholder }: { label: string; value: string; onChange: (v: string) => void; rows?: number; mono?: boolean; placeholder?: string }) {
  return (
    <Field label={label}>
      {(id) => (
        <Textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          spellCheck={!mono}
          onChange={(e) => onChange(e.target.value)}
          className={cn("min-h-40 resize-y rounded-xl bg-card p-3.5 text-sm", mono && "font-mono")}
        />
      )}
    </Field>
  );
}

export function SelectField({ label, value, onChange, options, hint }: { label: string; value: string; onChange: (v: string) => void; options: [value: string, label: string][]; hint?: string }) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <NativeSelect id={id} value={value} onChange={(e) => onChange(e.target.value)} className="w-full [&_select]:h-11 [&_select]:rounded-xl [&_select]:bg-card">
          {options.map(([v, l]) => (
            <NativeSelectOption key={v} value={v}>
              {l}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
    </Field>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      {label}
    </label>
  );
}

/** A row of mutually exclusive choices, built on native radios so arrow keys work. */
export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [value: T, label: string][] }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-border/70 bg-muted/70 p-1">
        {options.map(([v, l]) => (
          <label
            key={v}
            className="cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-brand has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function OutputBox({ children, mono }: { children: string; mono?: boolean }) {
  return (
    <pre
      tabIndex={0}
      aria-label="Output"
      className={cn("max-h-[28rem] overflow-auto rounded-xl border bg-muted/40 p-3.5 text-sm whitespace-pre-wrap break-words", mono ? "font-mono" : "font-sans")}
    >
      {children || <span className="text-muted-foreground">Output appears here.</span>}
    </pre>
  );
}
