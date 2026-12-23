"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { entitlement } from "@/lib/billing";
import { features } from "@/lib/env";
import {
  getConnection,
  saveRazorpayConnection,
  validateRazorpayKeys,
  gatewayMessage,
} from "@/lib/gateway";
import { collections } from "@/lib/mongo";
import { razorpay } from "@/lib/razorpay";
import { rateLimit } from "@/lib/rate-limit";
import { getProfile, getSession } from "@/lib/session";

export type ConnectState = {
  errors?: Record<string, string>;
  message?: string;
  ok?: boolean;
};

const keys = z.object({
  keyId: z
    .string()
    .trim()
    .regex(
      /^rzp_(test|live)_[A-Za-z0-9]{8,}$/,
      "Key ID starts with rzp_test_ or rzp_live_",
    ),
  keySecret: z.string().trim().min(16, "Paste the full Key Secret").max(64),
});

export async function connectRazorpay(
  _prev: ConnectState,
  formData: FormData,
): Promise<ConnectState> {
  const session = await getSession();
  if (!session) return { message: "Your session expired. Sign in again." };
  if (!(await getProfile(session.user.id)))
    return { message: "Finish your profile first." };
  if (!features.connect)
    return {
      message:
        "Connecting gateways isn't switched on yet (ENCRYPTION_KEY missing).",
    };

  const parsed = keys.safeParse({
    keyId: formData.get("keyId"),
    keySecret: formData.get("keySecret"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues)
      errors[String(i.path[0])] ??= i.message;
    return { errors };
  }
  if (!(await rateLimit(`connect:${session.user.id}`, 10, 3600))) {
    return { message: "Too many attempts. Try again in an hour." };
  }

  const check = await validateRazorpayKeys(
    parsed.data.keyId,
    parsed.data.keySecret,
  );
  if (!check.ok) return { message: check.message };
  await saveRazorpayConnection(
    session.user.id,
    parsed.data.keyId,
    parsed.data.keySecret,
  );
  refresh();
  return { ok: true };
}

export async function disconnectRazorpay() {
  const session = await getSession();
  if (!session) return;
  const { connections } = await collections();
  await connections.deleteOne({
    userId: session.user.id,
    provider: "razorpay",
  });
  refresh();
}

/** Re-tests the saved keys (e.g. after the creator rotated them in Razorpay). */
export async function testRazorpay() {
  const session = await getSession();
  if (!session) return;
  const conn = await getConnection(session.user.id);
  if (!conn) return;
  const { creatorRazorpay } = await import("@/lib/gateway");
  const { connections } = await collections();
  try {
    await creatorRazorpay(conn).orders.all({ count: 1 });
    await connections.updateOne(
      { _id: conn._id },
      { $set: { status: "active", lastError: null, updatedAt: new Date() } },
    );
  } catch (error) {
    await connections.updateOne(
      { _id: conn._id },
      {
        $set: {
          status: "error",
          lastError: gatewayMessage(error),
          updatedAt: new Date(),
        },
      },
    );
  }
  refresh();
}

export async function cancelPlan(): Promise<{ message?: string }> {
  const session = await getSession();
  if (!session) return { message: "Sign in again." };
  const profile = await getProfile(session.user.id);
  const b = profile ? entitlement(profile).billing : null;
  if (!profile || !b) return { message: "You're on the Free plan." };
  try {
    await razorpay().subscriptions.cancel(b.subscriptionId, true);
  } catch (error) {
    return { message: gatewayMessage(error) };
  }
  const { profiles } = await collections();
  await profiles.updateOne(
    { userId: profile.userId },
    { $set: { "billing.cancelAtPeriodEnd": true, updatedAt: new Date() } },
  );
  refresh();
  return {};
}
