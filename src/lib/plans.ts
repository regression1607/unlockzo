import type { BillingCurrency, BillingInterval, PlanId } from "@/lib/mongo";

const MB = 1024 * 1024;
const GB = 1024 * MB;

export type Feature = {
  key: string;
  label: string;
  /** Not built yet — shown as "soon" so nobody pays for something that doesn't work. */
  soon?: boolean;
};

export type PlanDef = {
  id: PlanId;
  name: string;
  tagline: string;
  /** Minor units (paise / cents). */
  price: Record<BillingCurrency, Record<BillingInterval, number>>;
  /** null = unlimited */
  paidDrops: number | null;
  downloads: number;
  maxFileBytes: number;
  storageBytes: number;
  team: number;
  gateways: string;
  analytics: string;
  support: string;
  features: Record<string, boolean>;
  highlight?: boolean;
};

export const FEATURES: Feature[] = [
  { key: "removeBadge", label: "Remove “Powered by Unlockzo”" },
  { key: "csv", label: "Buyer list (CSV export)", soon: true },
  { key: "coupons", label: "Discount coupons", soon: true },
  { key: "watermark", label: "PDF watermark with buyer email", soon: true },
  { key: "perVideo", label: "Per-video sales analytics", soon: true },
  { key: "multiGateway", label: "PayU & Cashfree", soon: true },
  { key: "customDomain", label: "Custom domain", soon: true },
];

const none = {
  removeBadge: false,
  csv: false,
  coupons: false,
  watermark: false,
  perVideo: false,
  multiGateway: false,
  customDomain: false,
};
const pro = {
  ...none,
  removeBadge: true,
  csv: true,
  coupons: true,
  watermark: true,
  perVideo: true,
  multiGateway: true,
};

export const PLANS: Record<PlanId, PlanDef> = {
  free: {
    id: "free",
    name: "Free",
    tagline: "Try it with your first drops",
    price: { INR: { month: 0, year: 0 }, USD: { month: 0, year: 0 } },
    paidDrops: 2,
    downloads: 100,
    maxFileBytes: 0,
    storageBytes: 0,
    team: 1,
    gateways: "Razorpay",
    analytics: "Views & unlocks",
    support: "Help pages",
    features: none,
  },
  basic: {
    id: "basic",
    name: "Basic",
    tagline: "For your first paying fans",
    price: {
      INR: { month: 5_900, year: 59_000 },
      USD: { month: 299, year: 2_900 },
    },
    paidDrops: 9,
    downloads: 500,
    maxFileBytes: 10 * MB,
    storageBytes: 1 * GB,
    team: 1,
    gateways: "Razorpay",
    analytics: "Views, unlocks & earnings",
    support: "Email",
    features: none,
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "Where most creators land",
    price: {
      INR: { month: 19_900, year: 199_000 },
      USD: { month: 799, year: 7_900 },
    },
    paidDrops: 49,
    downloads: 2_000,
    maxFileBytes: 20 * MB,
    storageBytes: 2 * GB,
    team: 1,
    gateways: "Razorpay · PayU & Cashfree soon",
    analytics: "+ per-video stats",
    support: "Priority email",
    features: pro,
    highlight: true,
  },
  studio: {
    id: "studio",
    name: "Studio",
    tagline: "For teams and coaching brands",
    price: {
      INR: { month: 59_900, year: 599_000 },
      USD: { month: 2_299, year: 22_900 },
    },
    paidDrops: null,
    downloads: 10_000,
    maxFileBytes: 100 * MB,
    storageBytes: 10 * GB,
    team: 3,
    gateways: "Several at once",
    analytics: "+ export",
    support: "Priority + WhatsApp",
    features: { ...pro, customDomain: true },
  },
};

export const PAID_PLANS = ["basic", "pro", "studio"] as const;
export const PLAN_ORDER: PlanId[] = ["free", "basic", "pro", "studio"];

export const isPaidPlan = (id: string): id is (typeof PAID_PLANS)[number] =>
  (PAID_PLANS as readonly string[]).includes(id);

export function money(minor: number, currency: BillingCurrency) {
  const value = minor / 100;
  return currency === "INR"
    ? `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
    : `$${value.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export const bytes = (n: number) =>
  n >= GB
    ? `${+(n / GB).toFixed(n % GB ? 1 : 0)} GB`
    : n >= MB
      ? `${+(n / MB).toFixed(n % MB ? 1 : 0)} MB`
      : `${Math.round(n / 1024)} KB`;

export const limitLabel = (n: number | null) =>
  n === null ? "Unlimited" : n.toLocaleString("en-IN");
