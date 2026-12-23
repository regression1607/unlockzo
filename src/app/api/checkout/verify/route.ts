import { after, NextResponse } from "next/server";
import { z } from "zod";
import { checkUsageAlerts } from "@/lib/billing";
import { markOrderPaid } from "@/lib/data";
import { sendAccessEmail } from "@/lib/email";
import { verifyCreatorPayment } from "@/lib/gateway";
import { collections } from "@/lib/mongo";

const body = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
});

/**
 * Called by the browser right after Checkout succeeds. The signature is checked with the
 * creator's own key secret, which proves the payment belongs to this order. No account needed.
 */
export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    parsed.data;

  const { orders, connections } = await collections();
  const order = await orders.findOne({ razorpayOrderId: razorpay_order_id });
  if (!order?.connectionId)
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const conn = await connections.findOne({ _id: order.connectionId });
  if (
    !conn ||
    !verifyCreatorPayment(
      conn,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    )
  ) {
    return NextResponse.json(
      { error: "Payment could not be verified" },
      { status: 400 },
    );
  }

  const paid = await markOrderPaid(
    { razorpayOrderId: razorpay_order_id },
    razorpay_payment_id,
  );
  if (paid) {
    after(() => sendAccessEmail(paid));
    after(() => checkUsageAlerts(order.creatorId));
  }
  return NextResponse.json({ status: "unlocked", token: order.accessToken });
}
