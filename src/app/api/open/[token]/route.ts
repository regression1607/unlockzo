import { NextResponse } from "next/server";
import { getOrderByToken } from "@/lib/data";
import { collections } from "@/lib/mongo";
import { presignDownload } from "@/lib/r2";

/** Opens a drop from a private access link — no account needed. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/open/[token]">,
) {
  const { token } = await ctx.params;
  const found = await getOrderByToken(token);
  if (!found)
    return NextResponse.json(
      { error: "This link isn't valid" },
      { status: 404 },
    );

  const { orders } = await collections();
  await orders.updateOne({ _id: found.order._id }, { $inc: { opens: 1 } });

  const d = found.post.delivery;
  const target =
    d.kind === "link" ? d.url : await presignDownload(d.key, d.name);
  const response = NextResponse.redirect(target, 303);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
