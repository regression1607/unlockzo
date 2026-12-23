import "server-only";
import { randomBytes } from "node:crypto";
import Razorpay from "razorpay";
import { decrypt, encrypt } from "@/lib/crypto";
import { collections, type ConnectionDoc } from "@/lib/mongo";
import { hmacEquals } from "@/lib/razorpay";

/**
 * A creator's own Razorpay account. Orders are created with *their* keys, so buyers pay
 * the creator directly and the money settles to the creator's bank.
 */
export function creatorRazorpay(
  conn: Pick<ConnectionDoc, "keyId" | "secretEnc">,
) {
  return new Razorpay({
    key_id: conn.keyId,
    key_secret: decrypt(conn.secretEnc),
  });
}

type RzpError = { statusCode?: number; error?: { description?: string } };

export const gatewayMessage = (error: unknown) =>
  (error as RzpError)?.error?.description ??
  (error instanceof Error ? error.message : "Razorpay rejected the request");

/** Checks a key pair with a harmless read call before we save it. */
export async function validateRazorpayKeys(keyId: string, secret: string) {
  try {
    await new Razorpay({ key_id: keyId, key_secret: secret }).orders.all({
      count: 1,
    });
    return { ok: true as const };
  } catch (error) {
    const status = (error as RzpError)?.statusCode;
    return {
      ok: false as const,
      message:
        status === 401
          ? "Razorpay didn't accept these keys. Copy both again from Razorpay → Account & Settings → API Keys."
          : gatewayMessage(error),
    };
  }
}

export async function getConnection(userId: string) {
  const { connections } = await collections();
  return connections.findOne({ userId, provider: "razorpay" });
}

export async function saveRazorpayConnection(
  userId: string,
  keyId: string,
  secret: string,
) {
  const { connections } = await collections();
  const now = new Date();
  const existing = await connections.findOne({ userId, provider: "razorpay" });
  await connections.updateOne(
    { userId, provider: "razorpay" },
    {
      $set: {
        keyId,
        secretEnc: encrypt(secret),
        mode: keyId.startsWith("rzp_live_") ? "live" : "test",
        status: "active",
        lastError: null,
        updatedAt: now,
      },
      $setOnInsert: {
        userId,
        provider: "razorpay",
        webhookSecretEnc: encrypt(randomBytes(24).toString("base64url")),
        createdAt: now,
      },
    },
    { upsert: true },
  );
  return Boolean(existing);
}

export function verifyCreatorPayment(
  conn: ConnectionDoc,
  orderId: string,
  paymentId: string,
  signature: string,
) {
  return hmacEquals(
    decrypt(conn.secretEnc),
    `${orderId}|${paymentId}`,
    signature,
  );
}

export function verifyCreatorWebhook(
  conn: ConnectionDoc,
  rawBody: string,
  signature: string,
) {
  return hmacEquals(decrypt(conn.webhookSecretEnc), rawBody, signature);
}

/** Asks the creator's Razorpay whether an order was paid — used when the buyer closed the tab. */
export async function fetchPaidPayment(conn: ConnectionDoc, orderId: string) {
  const rzp = creatorRazorpay(conn);
  const order = await rzp.orders.fetch(orderId);
  if (order.status !== "paid") return null;
  const payments = await rzp.orders.fetchPayments(orderId);
  const captured = payments.items.find((p) => p.status === "captured");
  return captured?.id ?? null;
}

/**
 * Finds a buyer's unfinished paid orders and asks each creator's Razorpay whether they were
 * actually paid (e.g. the tab closed before our callback). Returns how many were recovered.
 */
export async function reconcilePendingOrders(buyerEmail: string) {
  const { orders, connections } = await collections();
  const { markOrderPaid } = await import("@/lib/data");
  const pending = await orders
    .find({
      buyerEmail,
      status: "created",
      connectionId: { $type: "objectId" },
      createdAt: { $gt: new Date(Date.now() - 14 * 86_400_000) },
    })
    .limit(20)
    .toArray();
  let recovered = 0;
  for (const order of pending) {
    const conn = await connections.findOne({ _id: order.connectionId! });
    if (!conn || !order.razorpayOrderId) continue;
    try {
      const paymentId = await fetchPaidPayment(conn, order.razorpayOrderId);
      if (
        paymentId &&
        (await markOrderPaid(
          { razorpayOrderId: order.razorpayOrderId },
          paymentId,
        ))
      )
        recovered++;
    } catch (error) {
      console.error("[reconcile]", gatewayMessage(error));
    }
  }
  return recovered;
}
