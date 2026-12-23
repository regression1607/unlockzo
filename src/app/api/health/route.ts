import { connection } from "next/server";
import { env } from "@/lib/env";
import { ensureConnected, mongoClient } from "@/lib/mongo";

/**
 * Deployment self-check: whether each required setting is present and whether MongoDB
 * answers. Reports presence only — never secret values.
 */
export async function GET() {
  await connection();
  const has = (key: string) => Boolean(process.env[key]?.trim());

  let database = "ok";
  try {
    await ensureConnected();
    await mongoClient.db().command({ ping: 1 });
  } catch (error) {
    const e = error as Error;
    // Driver messages can echo the connection string; strip any credentials.
    database = `${e.name}: ${e.message.replace(/\/\/[^@/\s]*@/g, "//***@").slice(0, 240)}`;
  }

  const uri = process.env.MONGODB_URI?.trim();
  const settings = {
    NEXT_PUBLIC_SITE_URL: env.SITE_URL,
    BETTER_AUTH_URL: env.BETTER_AUTH_URL,
    BETTER_AUTH_SECRET: has("BETTER_AUTH_SECRET"),
    MONGODB_URI: uri
      ? {
          set: true,
          atlas: uri.startsWith("mongodb+srv://"),
          database: mongoClient.db().databaseName,
          hasComment: /\s#/.test(uri),
        }
      : "MISSING (falls back to localhost)",
    GOOGLE_CLIENT_ID: has("GOOGLE_CLIENT_ID"),
    GOOGLE_CLIENT_SECRET: has("GOOGLE_CLIENT_SECRET"),
    ENCRYPTION_KEY: has("ENCRYPTION_KEY"),
    RAZORPAY_KEY_ID: has("RAZORPAY_KEY_ID"),
    RAZORPAY_KEY_SECRET: has("RAZORPAY_KEY_SECRET"),
    RAZORPAY_WEBHOOK_SECRET: has("RAZORPAY_WEBHOOK_SECRET"),
  };

  return Response.json(
    { ok: database === "ok", database, settings },
    {
      status: database === "ok" ? 200 : 503,
      headers: { "cache-control": "no-store" },
    },
  );
}
