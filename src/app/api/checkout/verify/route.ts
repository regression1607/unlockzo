import { NextResponse } from "next/server";
import { z } from "zod";
import { markOrderPaid } from "@/lib/data";
import { features } from "@/lib/env";
import { collections } from "@/lib/mongo";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { getSession } from "@/lib/session";

const body = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if (!features.payments)
    return NextResponse.json({ error: "Payments are off" }, { status: 503 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    parsed.data;

  if (
    !verifyPaymentSignature(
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

  const { orders } = await collections();
  const order = await orders.findOne({ razorpayOrderId: razorpay_order_id });
  if (!order || order.buyerId !== session.user.id) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  await markOrderPaid(
    { razorpayOrderId: razorpay_order_id },
    razorpay_payment_id,
  );
  return NextResponse.json({
    status: "unlocked",
    postId: order.postId.toHexString(),
  });
}
