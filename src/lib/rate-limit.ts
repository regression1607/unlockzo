import "server-only";
import { collections } from "@/lib/mongo";

export function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** Fixed-window counter in MongoDB (TTL-cleaned). Returns true while under the limit. */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
) {
  const { rateLimits } = await collections();
  const now = Date.now();
  const window = Math.floor(now / 1000 / windowSeconds);
  const doc = await rateLimits.findOneAndUpdate(
    { _id: `${key}:${window}` },
    {
      $inc: { count: 1 },
      $setOnInsert: {
        expiresAt: new Date((window + 1) * windowSeconds * 1000),
      },
    },
    { upsert: true, returnDocument: "after" },
  );
  return (doc?.count ?? 0) <= limit;
}
