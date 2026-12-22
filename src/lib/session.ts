import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { collections, ensureConnected, type ProfileDoc } from "@/lib/mongo";

export async function getSession() {
  const requestHeaders = await headers();
  await ensureConnected();
  return auth.api.getSession({ headers: requestHeaders });
}

export async function getProfile(userId: string) {
  const { profiles } = await collections();
  return profiles.findOne({ userId });
}

/** Signed-in user or redirect to /login (returning to `next` afterwards). */
export async function requireUser(next: string) {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  return session.user;
}

/** Signed-in user with a completed profile, or redirect to onboarding. */
export async function requireProfile(next: string): Promise<{
  user: Awaited<ReturnType<typeof requireUser>>;
  profile: ProfileDoc;
}> {
  const user = await requireUser(next);
  const profile = await getProfile(user.id);
  if (!profile) redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  return { user, profile };
}

/** Only allow same-site relative redirects. */
export function safeNext(
  next: string | string[] | undefined,
  fallback = "/dashboard",
) {
  const value = Array.isArray(next) ? next[0] : next;
  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : fallback;
}
