import { describe, expect, it } from "vitest";
import { CURRENCIES, currencySymbol, detectCurrency, isCurrency } from "./currency";

describe("detectCurrency", () => {
  it("uses the time zone first, because it says where the visitor is", () => {
    expect(detectCurrency("Asia/Kolkata", ["en-US"])).toBe("INR");
    expect(detectCurrency("Europe/London", ["en-US"])).toBe("GBP");
    expect(detectCurrency("America/Toronto", ["en-US"])).toBe("CAD");
    expect(detectCurrency("Australia/Perth", ["en-GB"])).toBe("AUD");
    expect(detectCurrency("America/Indiana/Indianapolis", ["en-GB"])).toBe("USD");
    expect(detectCurrency("Europe/Berlin", ["en-US"])).toBe("EUR");
  });
  it("falls back to the browser language's region, then USD", () => {
    expect(detectCurrency("America/Bogota", ["en-IN", "en"])).toBe("INR");
    expect(detectCurrency("UTC", ["fr-CA"])).toBe("CAD");
    expect(detectCurrency("UTC", ["en"])).toBe("USD");
    expect(detectCurrency("UTC", ["not a locale!"])).toBe("USD");
    expect(detectCurrency("", [])).toBe("USD");
  });
  it("only detects currencies the picker offers", () => {
    for (const zone of ["Asia/Kolkata", "Europe/Paris", "Asia/Dubai", "Pacific/Auckland"]) expect(isCurrency(detectCurrency(zone, []))).toBe(true);
    expect(new Set(CURRENCIES).size).toBe(CURRENCIES.length);
  });
  it("gives a short symbol", () => {
    expect(currencySymbol("INR", "en-IN")).toBe("₹");
    expect(currencySymbol("GBP", "en-US")).toBe("£");
  });
});
