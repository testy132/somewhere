"use client";

import { ChevronDown, Coins } from "lucide-react";
import { CURRENCIES, currencyName } from "@/lib/currency";
import { setCurrencyChoice, useCurrency, useLocale } from "@/lib/format";

/**
 * Header control. "Auto" follows the visitor's country; any other choice is saved
 * in this browser. The native select sits invisibly over a compact label, so the
 * closed state shows just the code while the open list shows full names.
 */
export function CurrencyPicker() {
  const { choice, auto, code } = useCurrency();
  const locale = useLocale();
  return (
    <div className="relative flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-input bg-card px-2.5 text-sm font-medium shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40 hover:bg-muted">
      <Coins aria-hidden className="size-4 text-muted-foreground" />
      <span aria-hidden>{code}</span>
      <ChevronDown aria-hidden className="size-3.5 text-muted-foreground" />
      <select
        aria-label={`Currency: ${code}${choice === "auto" ? ", detected from your location" : ""}`}
        value={choice}
        onChange={(e) => setCurrencyChoice(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        <option value="auto">Auto – detected ({auto})</option>
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c} – {currencyName(c, locale)}
          </option>
        ))}
      </select>
    </div>
  );
}
