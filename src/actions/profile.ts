"use server";

import { MongoServerError } from "mongodb";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession, safeNext } from "@/lib/session";
import { collections } from "@/lib/mongo";
import {
  handleSchema,
  profileSchema,
  toFieldErrors,
  type FieldErrors,
} from "@/lib/validators";
import type { ToneId } from "@/lib/constants";

export type ProfileFormState = { errors?: FieldErrors; message?: string };

export async function saveProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await getSession();
  if (!session) return { message: "Your session expired. Sign in again." };

  const field = (k: string) => String(formData.get(k) ?? "");
  const parsed = profileSchema.safeParse({
    name: field("name"),
    handle: field("handle"),
    headline: field("headline"),
    bio: field("bio"),
    location: field("location"),
    phone: field("phone"),
    showPhone: formData.get("showPhone") === "on",
    tone: field("tone") || "ink",
    links: {
      youtube: field("youtube"),
      instagram: field("instagram"),
      x: field("x"),
      telegram: field("telegram"),
      website: field("website"),
    },
  });
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };

  const data = parsed.data;
  const { profiles } = await collections();
  const now = new Date();
  try {
    await profiles.updateOne(
      { userId: session.user.id },
      {
        $set: {
          name: data.name,
          handle: data.handle,
          headline: data.headline,
          bio: data.bio,
          location: data.location,
          phone: data.phone,
          showPhone: data.showPhone,
          tone: data.tone as ToneId,
          links: data.links,
          image: session.user.image ?? null,
          updatedAt: now,
        },
        $setOnInsert: {
          userId: session.user.id,
          createdAt: now,
        },
      },
      { upsert: true },
    );
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return { errors: { handle: "Someone already has that handle" } };
    }
    throw error;
  }

  // The app header (a shared layout) shows whether a card exists and its handle; a plain
  // redirect keeps the old layout, so purge it to re-render with the new card.
  revalidatePath("/", "layout");
  redirect(safeNext(field("next"), "/dashboard"));
}

export async function checkHandle(
  raw: string,
): Promise<{ ok: boolean; message: string }> {
  const parsed = handleSchema.safeParse(raw);
  if (!parsed.success)
    return { ok: false, message: parsed.error.issues[0].message };

  const session = await getSession();
  const { profiles } = await collections();
  const owner = await profiles.findOne(
    { handle: parsed.data },
    { projection: { userId: 1 } },
  );
  if (owner && owner.userId !== session?.user.id) {
    return { ok: false, message: "Taken — try another" };
  }
  return { ok: true, message: "Available" };
}
