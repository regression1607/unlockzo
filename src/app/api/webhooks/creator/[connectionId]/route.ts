import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { checkUsageAlerts } from "@/lib/billing";
import { isObjectId, markOrderPaid } from "@/lib/data";
import { sendAccessEmail } from "@/lib/email";
import { verifyCreatorWebhook } from "@/lib/gateway";
import { collections } from "@/lib/mongo";

type PaymentEntity = { id: string; order_id: string; amount: number };

/**
 * Optional webhook a creator adds in *their* Razorpay dashboard (events: payment.captured,
 * order.paid). It unlocks orders even if the buyer closed the tab before the callback.
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/webhooks/creator/[connectionId]">,
) {
  const { connectionId } = await ctx.params;
  if (!isObjectId(connectionId))
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { connections, orders } = await collections();
  const conn = await connections.findOne({ _id: new ObjectId(connectionId) });
  if (!conn) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const raw = await request.text();
  if (
    !verifyCreatorWebhook(
      conn,
      raw,
      request.headers.get("x-razorpay-signature") ?? "",
    )
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  const event = JSON.parse(raw) as {
    event: string;
    payload?: { payment?: { entity: PaymentEntity } };
  };
  const payment = event.payload?.payment?.entity;
  if (
    (event.event === "payment.captured" || event.event === "order.paid") &&
    payment?.order_id
  ) {
    const order = await orders.findOne({
      razorpayOrderId: payment.order_id,
      connectionId: conn._id!,
    });
    if (order && order.amountPaise === payment.amount) {
      const paid = await markOrderPaid(
        { razorpayOrderId: payment.order_id },
        payment.id,
      );
      if (paid) {
        await sendAccessEmail(paid);
        await checkUsageAlerts(order.creatorId);
      }
    }
  }
  return NextResponse.json({ ok: true });
}
