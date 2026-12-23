import "server-only";
import { ObjectId } from "mongodb";
import { sendUsageEmail } from "@/lib/email";
import {
  collections,
  db,
  type Billing,
  type BillingCurrency,
  type BillingInterval,
  type ProfileDoc,
} from "@/lib/mongo";
import { PLANS, type PlanDef } from "@/lib/plans";
import { razorpay } from "@/lib/razorpay";

const DAY = 86_400_000;
/** Days a halted/pending subscription keeps working while Razorpay retries the charge. */
export const GRACE_DAYS = 3;
const LIVE_STATUSES = new Set([
  "authenticated",
  "active",
  "pending",
  "halted",
  "cancelled",
  "completed",
]);

/** IST calendar month start — the usage period for the Free plan. */
function monthStartIST(now: Date) {
  const ist = new Date(now.getTime() + 5.5 * 3_600_000);
  return new Date(
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - 5.5 * 3_600_000,
  );
}
function nextMonthStartIST(now: Date) {
  const ist = new Date(now.getTime() + 5.5 * 3_600_000);
  return new Date(
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth() + 1, 1) - 5.5 * 3_600_000,
  );
}

export type Entitlement = {
  plan: PlanDef;
  billing: Billing | null;
  /** True while a failed renewal is being retried. */
  inGrace: boolean;
  periodStart: Date;
  periodEnd: Date;
};

/** What the creator is entitled to right now (falls back to Free when nothing is paid). */
export function entitlement(
  profile: Pick<ProfileDoc, "billing">,
  now = new Date(),
): Entitlement {
  const b = profile.billing;
  if (b && b.currentEnd && LIVE_STATUSES.has(b.status)) {
    const graceful = b.status === "halted" || b.status === "pending";
    const until = b.currentEnd.getTime() + (graceful ? GRACE_DAYS * DAY : 0);
    if (now.getTime() < until) {
      return {
        plan: PLANS[b.plan],
        billing: b,
        inGrace: graceful && now > b.currentEnd,
        periodStart:
          b.currentStart ??
          new Date(
            b.currentEnd.getTime() - (b.interval === "year" ? 365 : 30) * DAY,
          ),
        periodEnd: b.currentEnd,
      };
    }
  }
  return {
    plan: PLANS.free,
    billing: b ?? null,
    inGrace: false,
    periodStart: monthStartIST(now),
    periodEnd: nextMonthStartIST(now),
  };
}

export async function entitlementFor(userId: string) {
  const { profiles } = await collections();
  const profile = await profiles.findOne(
    { userId },
    { projection: { billing: 1 } },
  );
  return entitlement(profile ?? {});
}

export type Usage = {
  downloads: number;
  paidDrops: number;
  freeDrops: number;
  storageBytes: number;
};

export async function usageFor(
  userId: string,
  ent: Entitlement,
): Promise<Usage> {
  const { orders, posts } = await collections();
  const [downloads, [counts]] = await Promise.all([
    orders.countDocuments({
      creatorId: userId,
      status: "paid",
      paidAt: { $gte: ent.periodStart },
    }),
    posts
      .aggregate<{ paidLive: number; freeLive: number; storage: number }>([
        { $match: { creatorId: userId } },
        {
          $group: {
            _id: null,
            paidLive: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gt: ["$pricePaise", 0] },
                      { $eq: ["$status", "live"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            freeLive: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$pricePaise", 0] },
                      { $eq: ["$status", "live"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            storage: {
              $sum: {
                $cond: [
                  { $eq: ["$delivery.kind", "file"] },
                  "$delivery.size",
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray(),
  ]);
  return {
    downloads,
    paidDrops: counts?.paidLive ?? 0,
    freeDrops: counts?.freeLive ?? 0,
    storageBytes: counts?.storage ?? 0,
  };
}

/**
 * Paid drops that are allowed to sell: the oldest live paid drops up to the plan limit.
 * Anything beyond (e.g. after a downgrade) stays visible but can't be bought.
 */
export async function sellablePaidDropIds(userId: string, plan: PlanDef) {
  if (plan.paidDrops === null) return null;
  const { posts } = await collections();
  const ids = await posts
    .find(
      { creatorId: userId, status: "live", pricePaise: { $gt: 0 } },
      { projection: { _id: 1 } },
    )
    .sort({ createdAt: 1, _id: 1 })
    .limit(plan.paidDrops)
    .toArray();
  return new Set(ids.map((d) => d._id!.toHexString()));
}

/** Can this drop be unlocked right now? Checks downloads this period and paid-drop limits. */
export async function canUnlock(
  userId: string,
  postId: ObjectId,
  isPaid: boolean,
) {
  const ent = await entitlementFor(userId);
  const { orders } = await collections();
  const used = await orders.countDocuments({
    creatorId: userId,
    status: "paid",
    paidAt: { $gte: ent.periodStart },
  });
  if (used >= ent.plan.downloads) return false;
  if (isPaid) {
    const allowed = await sellablePaidDropIds(userId, ent.plan);
    if (allowed && !allowed.has(postId.toHexString())) return false;
  }
  return true;
}

/* ─────────────────────────── Platform subscriptions ─────────────────────────── */

/** Razorpay plan for (plan, interval, currency), created once on first use and cached. */
export async function razorpayPlanId(
  planId: Billing["plan"],
  interval: BillingInterval,
  currency: BillingCurrency,
) {
  const { billingPlans } = await collections();
  const key = `${planId}:${interval}:${currency}`;
  const cached = await billingPlans.findOne({ _id: key });
  if (cached) return cached.razorpayPlanId;
  const plan = PLANS[planId];
  const created = await razorpay().plans.create({
    period: interval === "month" ? "monthly" : "yearly",
    interval: 1,
    item: {
      name: `Unlockzo ${plan.name} (${interval === "month" ? "monthly" : "yearly"})`,
      amount: plan.price[currency][interval],
      currency,
      description: `${plan.name} plan`,
    },
    notes: { unlockzoPlan: planId, interval },
  });
  await billingPlans.updateOne(
    { _id: key },
    { $setOnInsert: { razorpayPlanId: created.id } },
    { upsert: true },
  );
  return (await billingPlans.findOne({ _id: key }))!.razorpayPlanId;
}

const ts = (s: number | null | undefined) => (s ? new Date(s * 1000) : null);

/**
 * Mirrors a Razorpay subscription onto the creator's profile. When a new subscription
 * becomes active, any previous one is cancelled immediately (plan switch).
 */
export async function syncSubscription(subscriptionId: string) {
  const { subscriptions, profiles } = await collections();
  const local = await subscriptions.findOne({ _id: subscriptionId });
  if (!local) return null;
  const remote = await razorpay().subscriptions.fetch(subscriptionId);
  const now = new Date();
  await subscriptions.updateOne(
    { _id: subscriptionId },
    { $set: { status: remote.status, updatedAt: now } },
  );

  const profile = await profiles.findOne({ userId: local.userId });
  if (!profile) return null;
  const isCurrent = profile.billing?.subscriptionId === subscriptionId;
  const becameLive =
    remote.status === "authenticated" || remote.status === "active";
  if (!isCurrent && !becameLive) return profile.billing ?? null;

  let currentStart = ts(remote.current_start);
  let currentEnd = ts(remote.current_end);
  if (!currentEnd && becameLive) {
    // Authenticated before the first charge lands: grant one period from now.
    currentStart = now;
    currentEnd = new Date(
      now.getTime() + (local.interval === "year" ? 365 : 30) * DAY,
    );
  }
  if (remote.ended_at)
    currentEnd = new Date(
      Math.min(currentEnd?.getTime() ?? now.getTime(), remote.ended_at * 1000),
    );

  const billing: Billing = {
    plan: local.plan,
    interval: local.interval,
    currency: local.currency,
    subscriptionId,
    status: remote.status,
    currentStart,
    currentEnd,
    cancelAtPeriodEnd: isCurrent
      ? (profile.billing?.cancelAtPeriodEnd ?? false)
      : false,
    updatedAt: now,
  };

  const previous = profile.billing;
  await profiles.updateOne(
    { userId: local.userId },
    { $set: { billing, updatedAt: now } },
  );
  if (
    !isCurrent &&
    previous &&
    previous.subscriptionId !== subscriptionId &&
    LIVE_STATUSES.has(previous.status)
  ) {
    await razorpay()
      .subscriptions.cancel(previous.subscriptionId, false)
      .catch((e) =>
        console.error(
          "[billing] couldn't cancel previous subscription",
          e?.error?.description ?? e,
        ),
      );
  }
  return billing;
}

/* ─────────────────────────────── Usage alerts ─────────────────────────────── */

async function creatorEmail(userId: string) {
  if (!ObjectId.isValid(userId)) return null;
  const user = await db
    .collection("users")
    .findOne({ _id: new ObjectId(userId) }, { projection: { email: 1 } });
  return (user?.email as string | undefined) ?? null;
}

/** Emails the creator once per period when downloads or storage cross 80% and 100%. */
export async function checkUsageAlerts(userId: string) {
  const { profiles } = await collections();
  const profile = await profiles.findOne({ userId });
  if (!profile) return;
  const ent = entitlement(profile);
  const usage = await usageFor(userId, ent);
  const period = ent.periodStart.toISOString().slice(0, 10);
  const sent = new Set(
    profile.usageAlerts?.period === period ? profile.usageAlerts.sent : [],
  );

  const checks: { key: string; used: number; limit: number; label: string }[] =
    [
      {
        key: "downloads",
        used: usage.downloads,
        limit: ent.plan.downloads,
        label: "downloads this month",
      },
      ...(ent.plan.storageBytes > 0
        ? [
            {
              key: "storage",
              used: usage.storageBytes,
              limit: ent.plan.storageBytes,
              label: "storage",
            },
          ]
        : []),
    ];
  const due: { key: string; pct: 80 | 100; label: string }[] = [];
  for (const c of checks) {
    const pct = c.used / c.limit;
    if (pct >= 1 && !sent.has(`${c.key}100`))
      due.push({ key: `${c.key}100`, pct: 100, label: c.label });
    else if (pct >= 0.8 && !sent.has(`${c.key}80`) && !sent.has(`${c.key}100`))
      due.push({ key: `${c.key}80`, pct: 80, label: c.label });
  }
  if (!due.length) return;

  for (const d of due) sent.add(d.key);
  await profiles.updateOne(
    { userId },
    { $set: { usageAlerts: { period, sent: [...sent] } } },
  );
  const to = await creatorEmail(userId);
  if (to)
    for (const d of due)
      await sendUsageEmail({
        to,
        name: profile.name,
        plan: ent.plan.name,
        label: d.label,
        pct: d.pct,
      });
}
