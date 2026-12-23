import "server-only";
import { MongoClient, type Collection, type ObjectId } from "mongodb";
import { io } from "next/cache";
import type { CategoryId, ToneId } from "@/lib/constants";
import { env } from "@/lib/env";

const globalForMongo = globalThis as unknown as {
  _unlockzoMongo?: MongoClient;
};

export const mongoClient =
  globalForMongo._unlockzoMongo ??
  new MongoClient(env.MONGODB_URI, {
    appName: "unlockzo",
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5_000,
  });

globalForMongo._unlockzoMongo = mongoClient;

export const db = mongoClient.db();

let connecting: Promise<MongoClient> | null = null;

/**
 * The driver closes the client for good if its first connection attempt fails (e.g. the
 * database was down or the IP wasn't allow-listed yet), so every later query would throw
 * "Topology is closed" until a restart. Calling connect() again revives the same client —
 * which Better Auth also holds — so we retry on the next request instead.
 */
export function ensureConnected() {
  connecting ??= mongoClient.connect().catch((error) => {
    connecting = null;
    throw error;
  });
  return connecting;
}

export type SocialLinks = {
  youtube?: string;
  instagram?: string;
  x?: string;
  telegram?: string;
  website?: string;
};

export type ProfileDoc = {
  _id?: ObjectId;
  userId: string;
  handle: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  phone: string;
  showPhone: boolean;
  links: SocialLinks;
  tone: ToneId;
  image: string | null;
  billing?: Billing;
  /** Usage emails already sent this period, e.g. { period: "2027-01-23", sent: ["downloads80"] }. */
  usageAlerts?: { period: string; sent: string[] };
  createdAt: Date;
  updatedAt: Date;
};

export type PlanId = "free" | "basic" | "pro" | "studio";
export type BillingInterval = "month" | "year";
export type BillingCurrency = "INR" | "USD";

/** The creator's Unlockzo subscription, mirrored from Razorpay Subscriptions on the platform account. */
export type Billing = {
  plan: Exclude<PlanId, "free">;
  interval: BillingInterval;
  currency: BillingCurrency;
  subscriptionId: string;
  status: string;
  currentStart: Date | null;
  currentEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  updatedAt: Date;
};

export type SubscriptionDoc = {
  _id: string; // Razorpay subscription id
  userId: string;
  plan: Exclude<PlanId, "free">;
  interval: BillingInterval;
  currency: BillingCurrency;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

/** A creator's own payment gateway. Buyers pay the creator directly; Unlockzo never holds the money. */
export type ConnectionDoc = {
  _id?: ObjectId;
  userId: string;
  provider: "razorpay";
  mode: "test" | "live";
  keyId: string;
  secretEnc: string;
  /** Optional webhook the creator can add in their own dashboard, so closed tabs still unlock. */
  webhookSecretEnc: string;
  status: "active" | "error";
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type LeadDoc = {
  _id?: ObjectId;
  name: string;
  email: string;
  phone: string;
  company: string;
  volume: string;
  needs: string[];
  message: string;
  createdAt: Date;
};

export type Delivery =
  | { kind: "link"; url: string }
  | { kind: "file"; key: string; name: string; size: number; mime: string };

export type PostDoc = {
  _id?: ObjectId;
  creatorId: string;
  slug: string;
  serial: number;
  title: string;
  description: string;
  category: CategoryId;
  pricePaise: number;
  tone: ToneId;
  delivery: Delivery;
  status: "live" | "hidden";
  views: number;
  unlocks: number;
  earningsPaise: number;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderDoc = {
  _id?: ObjectId;
  /** Signed-in buyer, or null for a guest who paid with just an email. */
  buyerId: string | null;
  buyerEmail: string;
  /** Private bearer link (/a/<token>) that opens the drop — works without an account. */
  accessToken: string;
  postId: ObjectId;
  creatorId: string;
  amountPaise: number;
  feePaise: number;
  creatorPaise: number;
  /** Creator's gateway the buyer paid through (null for free drops). */
  connectionId?: ObjectId | null;
  status: "created" | "paid";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  opens: number;
  createdAt: Date;
  paidAt: Date | null;
};

let indexes: Promise<void> | null = null;

function ensureIndexes() {
  indexes ??= Promise.all([
    db.collection("profiles").createIndex({ userId: 1 }, { unique: true }),
    db.collection("profiles").createIndex({ handle: 1 }, { unique: true }),
    db
      .collection("posts")
      .createIndex({ creatorId: 1, slug: 1 }, { unique: true }),
    db.collection("posts").createIndex({ creatorId: 1, createdAt: -1 }),
    db.collection("orders").createIndex({ buyerId: 1, postId: 1, status: 1 }),
    db.collection("orders").createIndex({ creatorId: 1, status: 1 }),
    db.collection("orders").createIndex({ buyerEmail: 1, status: 1 }),
    db.collection("orders").createIndex(
      { accessToken: 1 },
      {
        unique: true,
        partialFilterExpression: { accessToken: { $type: "string" } },
      },
    ),
    db
      .collection("orders")
      .createIndex({ creatorId: 1, status: 1, paidAt: -1 }),
    db
      .collection("connections")
      .createIndex({ userId: 1, provider: 1 }, { unique: true }),
    db.collection("subscriptions").createIndex({ userId: 1, createdAt: -1 }),
    db
      .collection("rate_limits")
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("orders").createIndex(
      { razorpayOrderId: 1 },
      {
        unique: true,
        partialFilterExpression: { razorpayOrderId: { $type: "string" } },
      },
    ),
  ])
    .then(() => undefined)
    .catch((error) => {
      indexes = null;
      throw error;
    });
  return indexes;
}

export async function collections() {
  // Database reads happen per request; never during prerendering of the static shell.
  await io();
  await ensureConnected();
  await ensureIndexes();
  return {
    profiles: db.collection<ProfileDoc>("profiles") as Collection<ProfileDoc>,
    posts: db.collection<PostDoc>("posts") as Collection<PostDoc>,
    orders: db.collection<OrderDoc>("orders") as Collection<OrderDoc>,
    connections: db.collection<ConnectionDoc>("connections"),
    subscriptions: db.collection<SubscriptionDoc>("subscriptions"),
    billingPlans: db.collection<{ _id: string; razorpayPlanId: string }>(
      "billing_plans",
    ),
    leads: db.collection<LeadDoc>("leads"),
    rateLimits: db.collection<{ _id: string; count: number; expiresAt: Date }>(
      "rate_limits",
    ),
  };
}
