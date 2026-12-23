import { NextResponse } from "next/server";
import { z } from "zod";
import { syncSubscription } from "@/lib/billing";
import { collections } from "@/lib/mongo";
import { verifySubscriptionSignature } from "@/lib/razorpay";
import { getSession } from "@/lib/session";

const body = z.object({
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_subscription_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } =
    parsed.data;

  if (
    !verifySubscriptionSignature(
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    )
  ) {
    return NextResponse.json(
      { error: "Payment could not be verified" },
      { status: 400 },
    );
  }
  const { subscriptions } = await collections();
  const sub = await subscriptions.findOne({
    _id: razorpay_subscription_id,
    userId: session.user.id,
  });
  if (!sub)
    return NextResponse.json(
      { error: "Subscription not found" },
      { status: 404 },
    );

  const billing = await syncSubscription(razorpay_subscription_id);
  return NextResponse.json({ ok: true, plan: billing?.plan ?? sub.plan });
}
