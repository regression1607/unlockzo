import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isObjectId, markOrderPaid } from "@/lib/data";
import { env, features } from "@/lib/env";
import { collections } from "@/lib/mongo";
import { razorpay } from "@/lib/razorpay";
import { getSession } from "@/lib/session";

const body = z.object({ postId: z.string().refine(isObjectId) });

export async function POST(request: Request) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Sign in to unlock" }, { status: 401 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const { posts, orders, profiles } = await collections();
  const post = await posts.findOne({
    _id: new ObjectId(parsed.data.postId),
    status: "live",
  });
  if (!post)
    return NextResponse.json(
      { error: "This drop is no longer available" },
      { status: 404 },
    );

  const buyerId = session.user.id;
  if (post.creatorId === buyerId) return NextResponse.json({ status: "owner" });

  const existing = await orders.findOne({
    buyerId,
    postId: post._id!,
    status: "paid",
  });
  if (existing) return NextResponse.json({ status: "unlocked" });

  const now = new Date();
  const base = {
    buyerId,
    postId: post._id!,
    creatorId: post.creatorId,
    amountPaise: post.pricePaise,
    opens: 0,
    createdAt: now,
  };

  if (post.pricePaise === 0) {
    const { insertedId } = await orders.insertOne({
      ...base,
      feePaise: 0,
      creatorPaise: 0,
      status: "created",
      razorpayOrderId: null,
      razorpayPaymentId: null,
      paidAt: null,
    });
    await markOrderPaid({ _id: insertedId }, null);
    return NextResponse.json({ status: "unlocked" });
  }

  if (!features.payments) {
    return NextResponse.json(
      { error: "Payments aren't switched on yet. Try again soon." },
      { status: 503 },
    );
  }

  const feePaise = Math.round(
    (post.pricePaise * env.PLATFORM_FEE_PERCENT) / 100,
  );
  const creatorPaise = post.pricePaise - feePaise;
  const creator = await profiles.findOne({ userId: post.creatorId });
  const holdUntil =
    Math.floor(now.getTime() / 1000) + env.PAYOUT_HOLD_DAYS * 86_400;

  const rzpOrder = await razorpay().orders.create({
    amount: post.pricePaise,
    currency: "INR",
    receipt: `uz_${post._id!.toHexString().slice(-8)}_${Date.now().toString(36)}`,
    notes: { postId: post._id!.toHexString(), buyerId },
    // Razorpay Route: the creator's share goes straight to their linked account,
    // held for the refund window. Without a linked account the platform settles manually.
    ...(creator?.razorpayAccountId
      ? {
          transfers: [
            {
              account: creator.razorpayAccountId,
              amount: creatorPaise,
              currency: "INR",
              on_hold: true,
              on_hold_until: holdUntil,
              notes: { postId: post._id!.toHexString() },
            },
          ],
        }
      : {}),
  } as Parameters<ReturnType<typeof razorpay>["orders"]["create"]>[0]);

  await orders.insertOne({
    ...base,
    feePaise,
    creatorPaise,
    status: "created",
    razorpayOrderId: rzpOrder.id,
    razorpayPaymentId: null,
    paidAt: null,
  });

  return NextResponse.json({
    status: "pay",
    keyId: env.RAZORPAY_KEY_ID,
    orderId: rzpOrder.id,
    amount: post.pricePaise,
    title: post.title,
    prefill: { name: session.user.name, email: session.user.email },
  });
}
