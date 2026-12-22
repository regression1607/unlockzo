import { randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { isObjectId, markOrderPaid } from "@/lib/data";
import { sendAccessEmail } from "@/lib/email";
import { env, features } from "@/lib/env";
import { collections } from "@/lib/mongo";
import { razorpay } from "@/lib/razorpay";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";

const body = z.object({
  postId: z.string().refine(isObjectId),
  email: z.email().max(200).optional(),
});

const newAccessToken = () => randomBytes(24).toString("base64url");

/**
 * Starts an unlock. Signed-in buyers use their account; guests only need an email.
 * Free drops unlock immediately; paid drops return a Razorpay order for Checkout.
 */
export async function POST(request: Request) {
  if (!(await rateLimit(`checkout:${clientIp(request)}`, 20, 600))) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 },
    );
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid email address" },
      { status: 400 },
    );
  }

  const session = await getSession();
  const buyerId = session?.user.id ?? null;
  const buyerEmail = (session?.user.email ?? parsed.data.email ?? "")
    .trim()
    .toLowerCase();
  if (!buyerEmail) {
    return NextResponse.json(
      { error: "Enter your email to continue" },
      { status: 400 },
    );
  }

  const { posts, orders, profiles } = await collections();
  const post = await posts.findOne({
    _id: new ObjectId(parsed.data.postId),
    status: "live",
  });
  if (!post) {
    return NextResponse.json(
      { error: "This drop is no longer available" },
      { status: 404 },
    );
  }
  if (buyerId && post.creatorId === buyerId)
    return NextResponse.json({ status: "owner" });

  if (buyerId) {
    const owned = await orders.findOne({
      postId: post._id!,
      status: "paid",
      $or: [
        { buyerId },
        ...(session!.user.emailVerified ? [{ buyerEmail }] : []),
      ],
    });
    if (owned) return NextResponse.json({ status: "unlocked" });
  }

  const now = new Date();
  const accessToken = newAccessToken();
  const base = {
    buyerId,
    buyerEmail,
    accessToken,
    postId: post._id!,
    creatorId: post.creatorId,
    amountPaise: post.pricePaise,
    opens: 0,
    createdAt: now,
    razorpayPaymentId: null,
    paidAt: null,
  };

  if (post.pricePaise === 0) {
    const { insertedId } = await orders.insertOne({
      ...base,
      feePaise: 0,
      creatorPaise: 0,
      status: "created",
      razorpayOrderId: null,
    });
    const paid = await markOrderPaid({ _id: insertedId }, null);
    if (paid) after(() => sendAccessEmail(paid));
    return NextResponse.json({ status: "unlocked", token: accessToken });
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
    notes: { postId: post._id!.toHexString(), buyerEmail },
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
  });

  return NextResponse.json({
    status: "pay",
    keyId: env.RAZORPAY_KEY_ID,
    orderId: rzpOrder.id,
    amount: post.pricePaise,
    title: post.title,
    prefill: {
      email: buyerEmail,
      ...(session ? { name: session.user.name } : {}),
    },
  });
}
