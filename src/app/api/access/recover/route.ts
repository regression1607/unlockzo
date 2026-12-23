import { NextResponse } from "next/server";
import { z } from "zod";
import { sendRecoveryEmail } from "@/lib/email";
import { features } from "@/lib/env";
import { reconcilePendingOrders } from "@/lib/gateway";
import { collections } from "@/lib/mongo";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const body = z.object({ email: z.email().max(200) });

/** Emails every access link bought with this address. Always answers the same way. */
export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Enter a valid email address" },
      { status: 400 },
    );
  if (!features.email)
    return NextResponse.json({ error: "email_off" }, { status: 503 });

  const email = parsed.data.email.trim().toLowerCase();
  const allowed =
    (await rateLimit(`recover:${clientIp(request)}`, 5, 3600)) &&
    (await rateLimit(`recover:${email}`, 3, 3600));
  if (!allowed)
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429 },
    );

  await reconcilePendingOrders(email);
  const { orders, posts, profiles } = await collections();
  const paid = await orders
    .find({ buyerEmail: email, status: "paid" })
    .sort({ paidAt: -1 })
    .limit(100)
    .toArray();

  if (paid.length > 0) {
    const postDocs = await posts
      .find({ _id: { $in: paid.map((o) => o.postId) } })
      .toArray();
    const creators = await profiles
      .find({ userId: { $in: [...new Set(postDocs.map((p) => p.creatorId))] } })
      .toArray();
    const seen = new Set<string>();
    const items = paid.flatMap((o) => {
      const key = o.postId.toHexString();
      const post = postDocs.find((p) => p._id!.toHexString() === key);
      if (!post || seen.has(key) || !o.accessToken) return [];
      seen.add(key);
      const creator = creators.find((c) => c.userId === post.creatorId);
      return [
        {
          title: post.title,
          creator: creator?.name ?? "the creator",
          token: o.accessToken,
        },
      ];
    });
    if (items.length) await sendRecoveryEmail({ to: email, items });
  }

  return NextResponse.json({ ok: true });
}
