import type { BillingCurrency } from "@/lib/mongo";

/** Countries in the picker. Billing is in INR (India) or USD (everywhere else). */
export const COUNTRIES: { code: string; name: string }[] = [
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "SG", name: "Singapore" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "NL", name: "Netherlands" },
  { code: "IE", name: "Ireland" },
  { code: "NZ", name: "New Zealand" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "QA", name: "Qatar" },
  { code: "KW", name: "Kuwait" },
  { code: "OM", name: "Oman" },
  { code: "MY", name: "Malaysia" },
  { code: "ID", name: "Indonesia" },
  { code: "PH", name: "Philippines" },
  { code: "JP", name: "Japan" },
  { code: "NP", name: "Nepal" },
  { code: "BD", name: "Bangladesh" },
  { code: "LK", name: "Sri Lanka" },
  { code: "PK", name: "Pakistan" },
  { code: "NG", name: "Nigeria" },
  { code: "KE", name: "Kenya" },
  { code: "ZA", name: "South Africa" },
  { code: "ZZ", name: "Other country" },
];

const KNOWN = new Set(COUNTRIES.map((c) => c.code));

export const currencyForCountry = (code: string): BillingCurrency =>
  code === "IN" ? "INR" : "USD";

/** 🇮🇳-style flag from an ISO code (🌐 for "Other"). */
export const flag = (code: string) =>
  code === "ZZ"
    ? "🌐"
    : String.fromCodePoint(
        ...[...code].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65),
      );

const TZ_COUNTRY: Record<string, string> = {
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Dubai": "AE",
  "Asia/Singapore": "SG",
  "Europe/London": "GB",
  "Europe/Berlin": "DE",
  "Europe/Paris": "FR",
  "Europe/Amsterdam": "NL",
  "Europe/Dublin": "IE",
  "Asia/Riyadh": "SA",
  "Asia/Qatar": "QA",
  "Asia/Kuwait": "KW",
  "Asia/Muscat": "OM",
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Jakarta": "ID",
  "Asia/Manila": "PH",
  "Asia/Tokyo": "JP",
  "Asia/Kathmandu": "NP",
  "Asia/Katmandu": "NP",
  "Asia/Dhaka": "BD",
  "Asia/Colombo": "LK",
  "Asia/Karachi": "PK",
  "Africa/Lagos": "NG",
  "Africa/Nairobi": "KE",
  "Africa/Johannesburg": "ZA",
  "Pacific/Auckland": "NZ",
};

/** Best guess from the browser: time zone first, then the locale's region. */
export function detectCountry(): string {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz]!;
  if (tz.startsWith("America/"))
    return tz.includes("Toronto") || tz.includes("Vancouver") ? "CA" : "US";
  if (tz.startsWith("Australia/")) return "AU";
  const region = navigator.language.split("-")[1]?.toUpperCase();
  return region && KNOWN.has(region) ? region : "ZZ";
}

const KEY = "unlockzo.country";
const listeners = new Set<() => void>();

export const countryStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  },
  get(): string {
    const saved = localStorage.getItem(KEY);
    return saved && KNOWN.has(saved) ? saved : detectCountry();
  },
  set(code: string) {
    localStorage.setItem(KEY, code);
    listeners.forEach((l) => l());
  },
};
