"use client";

import { useMemo, useSyncExternalStore } from "react";
import { detectCurrency, isCurrency } from "@/lib/currency";

const noSubscribe = () => () => {};

/** The browser's locale after hydration; en-US while server rendering so markup matches. */
export function useLocale() {
  return useSyncExternalStore(noSubscribe, () => navigator.language || "en-US", () => "en-US");
}

export function makeFormat(locale: string, currency = "USD") {
  const num = (n: number, maxDigits = 2) => n.toLocaleString(locale, { maximumFractionDigits: maxDigits });
  return {
    locale,
    num,
    pct: (n: number, maxDigits = 2) => `${num(n, maxDigits)}%`,
    money: (n: number) => n.toLocaleString(locale, { style: "currency", currency }),
    date: (d: Date) => d.toLocaleDateString(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
    /** A yyyy-MM-ddTHH:mm wall time, shown as written (no shift into the viewer's zone). */
    wall: (wall: string) =>
      new Date(`${wall}:00Z`).toLocaleString(locale, { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }),
    hm: (totalMinutes: number) => {
      const m = Math.round(totalMinutes);
      return `${Math.floor(m / 60)} h ${m % 60} min`;
    },
  };
}

// ---------- Currency: detected from the visitor's country, overridable ----------

const CURRENCY_KEY = "kittara-currency";
const CURRENCY_EVENT = "kittara-currency-change";

const subscribeCurrency = (cb: () => void) => {
  window.addEventListener(CURRENCY_EVENT, cb);
  window.addEventListener("storage", cb); // keep other open tabs in step
  return () => {
    window.removeEventListener(CURRENCY_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

function readChoice() {
  try {
    const c = localStorage.getItem(CURRENCY_KEY) ?? "";
    return isCurrency(c) ? c : "auto";
  } catch {
    return "auto";
  }
}

/** "auto" or a currency code the visitor picked; saved in this browser only. */
export function setCurrencyChoice(choice: string) {
  try {
    if (choice === "auto") localStorage.removeItem(CURRENCY_KEY);
    else localStorage.setItem(CURRENCY_KEY, choice);
  } catch {
    // storage blocked: nothing to persist
  }
  window.dispatchEvent(new Event(CURRENCY_EVENT));
}

const detected = () => detectCurrency(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages ?? [navigator.language]);

export function useCurrency() {
  const choice = useSyncExternalStore(subscribeCurrency, readChoice, () => "auto");
  const auto = useSyncExternalStore(noSubscribe, detected, () => "USD");
  return { choice, auto, code: choice === "auto" ? auto : choice };
}

export function useFormat() {
  const locale = useLocale();
  const { code } = useCurrency();
  return useMemo(() => makeFormat(locale, code), [locale, code]);
}

export const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

const isoToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Today as yyyy-MM-dd in the viewer's zone; empty while server rendering. */
export const useToday = () => useSyncExternalStore(noSubscribe, isoToday, () => "");

/** The viewer's IANA time zone; empty while server rendering. */
export const useLocalZone = () => useSyncExternalStore(noSubscribe, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "");
