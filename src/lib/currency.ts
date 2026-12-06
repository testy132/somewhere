/** Currencies offered in the picker: the launch markets first, then other common ones. */
export const CURRENCIES = [
  "USD", "GBP", "CAD", "AUD", "EUR", "INR", "NZD", "AED", "SGD", "JPY", "CNY", "HKD", "CHF", "SEK", "NOK", "DKK", "PLN",
  "ZAR", "BRL", "MXN", "KRW", "PKR", "BDT", "LKR", "NPR", "PHP", "IDR", "MYR", "THB", "SAR", "NGN", "KES", "ILS", "TRY",
] as const;

const EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" ");

const COUNTRY_CURRENCY: Record<string, string> = {
  US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", AE: "AED", SG: "SGD", JP: "JPY", CN: "CNY", HK: "HKD",
  CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", ZA: "ZAR", BR: "BRL", MX: "MXN", KR: "KRW", PK: "PKR", BD: "BDT",
  LK: "LKR", NP: "NPR", PH: "PHP", ID: "IDR", MY: "MYR", TH: "THB", SA: "SAR", NG: "NGN", KE: "KES", IL: "ILS", TR: "TRY",
  ...Object.fromEntries(EURO.map((c) => [c, "EUR"])),
};

// Zones that identify one country. America/* is shared, so only US and Canadian cities are listed.
const ZONE_COUNTRY: Record<string, string> = {
  "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Europe/London": "GB", "Europe/Belfast": "GB", "Europe/Dublin": "IE",
  "Pacific/Auckland": "NZ", "Asia/Dubai": "AE", "Asia/Singapore": "SG", "Asia/Tokyo": "JP", "Asia/Shanghai": "CN",
  "Asia/Hong_Kong": "HK", "Europe/Zurich": "CH", "Europe/Stockholm": "SE", "Europe/Oslo": "NO", "Europe/Copenhagen": "DK",
  "Europe/Warsaw": "PL", "Africa/Johannesburg": "ZA", "America/Sao_Paulo": "BR", "America/Mexico_City": "MX",
  "Asia/Seoul": "KR", "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Asia/Colombo": "LK", "Asia/Kathmandu": "NP",
  "Asia/Katmandu": "NP", "Asia/Manila": "PH", "Asia/Jakarta": "ID", "Asia/Kuala_Lumpur": "MY", "Asia/Bangkok": "TH",
  "Asia/Riyadh": "SA", "Africa/Lagos": "NG", "Africa/Nairobi": "KE", "Asia/Jerusalem": "IL", "Europe/Istanbul": "TR",
  "Europe/Berlin": "DE", "Europe/Paris": "FR", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Amsterdam": "NL",
  "Europe/Brussels": "BE", "Europe/Vienna": "AT", "Europe/Lisbon": "PT", "Europe/Helsinki": "FI", "Europe/Athens": "GR",
  "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US",
  "America/Phoenix": "US", "America/Anchorage": "US", "America/Detroit": "US", "America/Boise": "US", "Pacific/Honolulu": "US",
  "America/Toronto": "CA", "America/Vancouver": "CA", "America/Montreal": "CA", "America/Edmonton": "CA",
  "America/Winnipeg": "CA", "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA", "America/Moncton": "CA",
};

function zoneCountry(zone: string) {
  if (zone.startsWith("Australia/")) return "AU";
  if (zone.startsWith("America/Indiana/") || zone.startsWith("America/Kentucky/")) return "US";
  return ZONE_COUNTRY[zone];
}

function localeCountry(locale: string) {
  try {
    return new Intl.Locale(locale).maximize().region;
  } catch {
    return undefined;
  }
}

/**
 * Best guess at the visitor's currency without any network call: the time zone
 * says where they are, the browser language is the fallback, then USD.
 */
export function detectCurrency(zone: string, languages: readonly string[]) {
  const byZone = COUNTRY_CURRENCY[zoneCountry(zone) ?? ""];
  if (byZone) return byZone;
  for (const l of languages) {
    const c = COUNTRY_CURRENCY[localeCountry(l) ?? ""];
    if (c) return c;
  }
  return "USD";
}

export const isCurrency = (c: string): c is (typeof CURRENCIES)[number] => (CURRENCIES as readonly string[]).includes(c);

export function currencyName(code: string, locale: string) {
  try {
    return new Intl.DisplayNames([locale], { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function currencySymbol(code: string, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency: code, currencyDisplay: "narrowSymbol" }).formatToParts(0).find((p) => p.type === "currency")?.value ?? code;
}
