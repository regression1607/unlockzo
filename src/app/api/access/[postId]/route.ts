import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { hasAccess, isObjectId } from "@/lib/data";
import { collections } from "@/lib/mongo";
import { presignDownload } from "@/lib/r2";
import { getSession } from "@/lib/session";

/** Opens an unlocked drop: redirects to the creator's link or a 5-minute file URL. */
export async function GET(
  request: Request,
  ctx: RouteContext<"/api/access/[postId]">,
) {
  const { postId } = await ctx.params;
  const session = await getSession();
  if (!session) {
    const next = new URL(request.url).pathname;
    return NextResponse.redirect(
      new URL(`/login?next=${encodeURIComponent(next)}`, request.url),
    );
  }
  if (!isObjectId(postId))
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { posts, orders } = await collections();
  const post = await posts.findOne({ _id: new ObjectId(postId) });
  if (!post || !(await hasAccess(session.user, post))) {
    return NextResponse.json(
      { error: "Unlock this drop first" },
      { status: 403 },
    );
  }

  if (post.creatorId !== session.user.id) {
    await orders.updateOne(
      { buyerId: session.user.id, postId: post._id!, status: "paid" as const },
      { $inc: { opens: 1 } },
    );
  }

  const target =
    post.delivery.kind === "link"
      ? post.delivery.url
      : await presignDownload(post.delivery.key, post.delivery.name);

  const response = NextResponse.redirect(target, 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
