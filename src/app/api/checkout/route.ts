import { randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { canUnlock, checkUsageAlerts } from "@/lib/billing";
import { isObjectId, markOrderPaid } from "@/lib/data";
import { sendAccessEmail } from "@/lib/email";
import { creatorRazorpay, gatewayMessage, getConnection } from "@/lib/gateway";
import { collections } from "@/lib/mongo";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";

const body = z.object({
  postId: z.string().refine(isObjectId),
  email: z.email().max(200).optional(),
});

const newAccessToken = () => randomBytes(24).toString("base64url");

const UNAVAILABLE =
  "This drop is temporarily unavailable. Please check back soon.";

/**
 * Starts an unlock. Signed-in buyers use their account; guests only need an email.
 * Free drops unlock immediately. Paid drops create an order on the *creator's own*
 * Razorpay account — the money goes to them, Unlockzo takes no cut.
 */
export async function POST(request: Request) {
  if (!(await rateLimit(`checkout:${clientIp(request)}`, 20, 600))) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in a few minutes." },
      { status: 429 },
    );
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter a valid email address" },
      { status: 400 },
    );

  const session = await getSession();
  const buyerId = session?.user.id ?? null;
  const buyerEmail = (session?.user.email ?? parsed.data.email ?? "")
    .trim()
    .toLowerCase();
  if (!buyerEmail)
    return NextResponse.json(
      { error: "Enter your email to continue" },
      { status: 400 },
    );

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

  const isPaid = post.pricePaise > 0;
  if (!(await canUnlock(post.creatorId, post._id!, isPaid))) {
    return NextResponse.json({ error: UNAVAILABLE }, { status: 403 });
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
    feePaise: 0,
    creatorPaise: post.pricePaise,
    opens: 0,
    createdAt: now,
    razorpayPaymentId: null,
    paidAt: null,
  };

  if (!isPaid) {
    const { insertedId } = await orders.insertOne({
      ...base,
      connectionId: null,
      status: "created",
      razorpayOrderId: null,
    });
    const paid = await markOrderPaid({ _id: insertedId }, null);
    if (paid) {
      after(() => sendAccessEmail(paid));
      after(() => checkUsageAlerts(post.creatorId));
    }
    return NextResponse.json({ status: "unlocked", token: accessToken });
  }

  const conn = await getConnection(post.creatorId);
  if (!conn || conn.status !== "active") {
    return NextResponse.json(
      {
        error: "This creator hasn't switched on payments yet. Check back soon.",
      },
      { status: 503 },
    );
  }

  const creator = await profiles.findOne(
    { userId: post.creatorId },
    { projection: { name: 1 } },
  );
  let rzpOrderId: string;
  try {
    const order = await creatorRazorpay(conn).orders.create({
      amount: post.pricePaise,
      currency: "INR",
      receipt: `uz_${post._id!.toHexString().slice(-8)}_${Date.now().toString(36)}`,
      notes: { postId: post._id!.toHexString(), buyerEmail, via: "unlockzo" },
    });
    rzpOrderId = order.id;
  } catch (error) {
    console.error("[checkout] creator gateway error", gatewayMessage(error));
    return NextResponse.json(
      {
        error:
          "The creator's payment account isn't responding. Try again later.",
      },
      { status: 502 },
    );
  }

  await orders.insertOne({
    ...base,
    connectionId: conn._id!,
    status: "created",
    razorpayOrderId: rzpOrderId,
  });

  return NextResponse.json({
    status: "pay",
    keyId: conn.keyId,
    orderId: rzpOrderId,
    amount: post.pricePaise,
    title: post.title,
    merchant: creator?.name ?? "Unlockzo",
    prefill: {
      email: buyerEmail,
      ...(session ? { name: session.user.name } : {}),
    },
  });
}
