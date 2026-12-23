import { NextResponse } from "next/server";
import { z } from "zod";
import { entitlement, razorpayPlanId } from "@/lib/billing";
import { env, features } from "@/lib/env";
import { gatewayMessage } from "@/lib/gateway";
import { collections } from "@/lib/mongo";
import { razorpay } from "@/lib/razorpay";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getProfile, getSession } from "@/lib/session";

const body = z.object({
  plan: z.enum(["basic", "pro", "studio"]),
  interval: z.enum(["month", "year"]),
  currency: z.enum(["INR", "USD"]),
});

/** Creates a Razorpay subscription on Unlockzo's account; the browser opens Checkout with it. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const profile = await getProfile(session.user.id);
  if (!profile)
    return NextResponse.json(
      { error: "Finish your profile first" },
      { status: 403 },
    );
  if (!features.billing)
    return NextResponse.json(
      { error: "Billing isn't switched on yet." },
      { status: 503 },
    );
  if (!(await rateLimit(`subscribe:${clientIp(request)}`, 10, 600))) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 },
    );
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { plan, interval, currency } = parsed.data;

  const current = entitlement(profile);
  const b = current.billing;
  if (
    current.plan.id === plan &&
    b?.interval === interval &&
    b.currency === currency &&
    !b.cancelAtPeriodEnd
  ) {
    return NextResponse.json(
      { error: "You're already on this plan." },
      { status: 409 },
    );
  }

  try {
    const planId = await razorpayPlanId(plan, interval, currency);
    const sub = await razorpay().subscriptions.create({
      plan_id: planId,
      total_count: interval === "month" ? 120 : 10,
      customer_notify: 1,
      notes: { userId: session.user.id, plan, interval, currency },
    });
    const now = new Date();
    const { subscriptions } = await collections();
    await subscriptions.insertOne({
      _id: sub.id,
      userId: session.user.id,
      plan,
      interval,
      currency,
      status: sub.status,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json({
      keyId: env.RAZORPAY_KEY_ID,
      subscriptionId: sub.id,
      prefill: {
        name: profile.name,
        email: session.user.email,
        contact: profile.phone,
      },
    });
  } catch (error) {
    const message = gatewayMessage(error);
    console.error("[billing] subscribe failed", message);
    return NextResponse.json(
      {
        error:
          currency === "USD"
            ? `Couldn't start a USD subscription: ${message}`
            : message,
      },
      { status: 502 },
    );
  }
}
