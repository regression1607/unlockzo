import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { env, features } from "@/lib/env";

let client: Razorpay | null = null;

/** Unlockzo's own Razorpay account, used only to bill creators' subscriptions. */
export function razorpay() {
  if (!features.billing) throw new Error("Billing is not configured");
  client ??= new Razorpay({
    key_id: env.RAZORPAY_KEY_ID!,
    key_secret: env.RAZORPAY_KEY_SECRET!,
  });
  return client;
}

function safeEqualHex(expected: string, received: string) {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hmacEquals(secret: string, payload: string, signature: string) {
  return safeEqualHex(
    createHmac("sha256", secret).update(payload).digest("hex"),
    signature,
  );
}

/** Checkout signature for a subscription's authorisation payment (platform account). */
export function verifySubscriptionSignature(
  paymentId: string,
  subscriptionId: string,
  signature: string,
) {
  return hmacEquals(
    env.RAZORPAY_KEY_SECRET!,
    `${paymentId}|${subscriptionId}`,
    signature,
  );
}

/** `X-Razorpay-Signature` on the platform webhook, computed over the raw body. */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return false;
  return hmacEquals(env.RAZORPAY_WEBHOOK_SECRET, rawBody, signature);
}
