import { after, NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/data";
import { sendAccessEmail } from "@/lib/email";
import { collections } from "@/lib/mongo";
import { verifyWebhookSignature } from "@/lib/razorpay";

type PaymentEntity = {
  id: string;
  order_id: string;
  amount: number;
  status: string;
};

/**
 * Source of truth for payments. Configure in Razorpay Dashboard → Webhooks with
 * events `payment.captured` and `order.paid`, pointing at /api/webhooks/razorpay.
 * If the buyer closed the tab before the Checkout callback, this still unlocks the
 * order and emails them their access link.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as {
    event: string;
    payload?: { payment?: { entity: PaymentEntity } };
  };

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    if (payment?.order_id) {
      const { orders } = await collections();
      const order = await orders.findOne({ razorpayOrderId: payment.order_id });
      if (order && order.amountPaise === payment.amount) {
        const paid = await markOrderPaid(
          { razorpayOrderId: payment.order_id },
          payment.id,
        );
        if (paid) after(() => sendAccessEmail(paid));
      }
    }
  }

  return NextResponse.json({ ok: true });
}
