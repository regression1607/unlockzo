import { NextResponse } from "next/server";
import { syncSubscription } from "@/lib/billing";
import { verifyWebhookSignature } from "@/lib/razorpay";

/**
 * Unlockzo's own Razorpay account. Only creator subscriptions are billed here
 * (subscription.authenticated / activated / charged / pending / halted / cancelled / completed).
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (
    !verifyWebhookSignature(
      raw,
      request.headers.get("x-razorpay-signature") ?? "",
    )
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  const event = JSON.parse(raw) as {
    event: string;
    payload?: { subscription?: { entity?: { id?: string } } };
  };
  const id = event.payload?.subscription?.entity?.id;
  if (event.event.startsWith("subscription.") && id) await syncSubscription(id);
  return NextResponse.json({ ok: true });
}
