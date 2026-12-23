"use server";

import { MongoServerError, ObjectId } from "mongodb";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ALLOWED_UPLOADS, type CategoryId, type ToneId } from "@/lib/constants";
import { entitlementFor } from "@/lib/billing";
import { isObjectId } from "@/lib/data";
import { bytes, limitLabel } from "@/lib/plans";
import { features } from "@/lib/env";
import { fileExt } from "@/lib/format";
import { collections, type Delivery, type PostDoc } from "@/lib/mongo";
import { deleteObject, headObject } from "@/lib/r2";
import { getProfile, getSession } from "@/lib/session";
import {
  normaliseUrl,
  postSchema,
  toFieldErrors,
  type FieldErrors,
} from "@/lib/validators";

export type PostFormState = { errors?: FieldErrors; message?: string };

const slugify = (title: string) =>
  title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "") || "drop";

function readPost(formData: FormData) {
  const field = (k: string) => {
    const v = formData.get(k);
    return v === null ? undefined : String(v);
  };
  return postSchema.safeParse({
    title: field("title"),
    description: field("description") ?? "",
    category: field("category"),
    price: field("price"),
    tone: field("tone") || "ink",
    deliveryKind: field("deliveryKind"),
    url: field("url"),
    fileKey: field("fileKey") || undefined,
    fileName: field("fileName") || undefined,
    fileSize: field("fileSize") || undefined,
    fileMime: field("fileMime") || undefined,
  });
}

async function resolveDelivery(
  userId: string,
  data: NonNullable<ReturnType<typeof readPost>["data"]>,
  current?: Delivery,
): Promise<{ delivery: Delivery } | { errors: FieldErrors }> {
  const fail = (message: string) => ({ errors: { file: message } });
  if (data.deliveryKind === "link") {
    return { delivery: { kind: "link", url: normaliseUrl(data.url!) } };
  }
  if (current?.kind === "file" && current.key === data.fileKey)
    return { delivery: current };

  if (!features.uploads)
    return fail("Uploads aren't set up yet — share a link instead");
  if (!data.fileKey!.startsWith(`uploads/${userId}/`))
    return fail("Upload not recognised");

  const ext = fileExt(data.fileName!);
  if (!ALLOWED_UPLOADS[ext]) return fail("That file type isn't supported");

  const object = await headObject(data.fileKey!);
  if (!object) return fail("Upload didn't finish — try again");
  const { plan } = await entitlementFor(userId);
  if (object.size > plan.maxFileBytes)
    return fail(
      plan.maxFileBytes === 0
        ? "Uploads start on the Basic plan — share a link instead"
        : `Files can be up to ${bytes(plan.maxFileBytes)} on ${plan.name}`,
    );

  return {
    delivery: {
      kind: "file",
      key: data.fileKey!,
      name: data.fileName!,
      size: object.size,
      mime: ALLOWED_UPLOADS[ext][0],
    },
  };
}

export async function createPost(
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const session = await getSession();
  if (!session) return { message: "Your session expired. Sign in again." };
  const profile = await getProfile(session.user.id);
  if (!profile) return { message: "Finish your profile first." };

  const parsed = readPost(formData);
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };

  if (parsed.data.price > 0) {
    const blocked = await paidDropBlocked(session.user.id);
    if (blocked) return { errors: { price: blocked } };
  }

  const resolved = await resolveDelivery(session.user.id, parsed.data);
  if ("errors" in resolved) return { errors: resolved.errors };
  const { delivery } = resolved;

  const { posts } = await collections();
  const base = slugify(parsed.data.title);
  const serial =
    (await posts.countDocuments({ creatorId: session.user.id })) + 1;
  const now = new Date();

  let created: string | null = null;
  for (let attempt = 0; attempt < 20 && !created; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
    try {
      await posts.insertOne({
        creatorId: session.user.id,
        slug,
        serial,
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category as CategoryId,
        pricePaise: parsed.data.price * 100,
        tone: parsed.data.tone as ToneId,
        delivery,
        status: "live",
        views: 0,
        unlocks: 0,
        earningsPaise: 0,
        createdAt: now,
        updatedAt: now,
      });
      created = slug;
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) continue;
      throw error;
    }
  }
  if (!created)
    return {
      message: "Couldn't create a link for that title. Try rewording it.",
    };
  redirect(`/dashboard?created=${encodeURIComponent(created)}`);
}

/** Null when the creator may have one more live paid drop; otherwise the reason they can't. */
async function paidDropBlocked(userId: string, excludeId?: ObjectId) {
  const { plan } = await entitlementFor(userId);
  if (plan.paidDrops === null) return null;
  const { posts } = await collections();
  const live = await posts.countDocuments({
    creatorId: userId,
    status: "live",
    pricePaise: { $gt: 0 },
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });
  return live >= plan.paidDrops
    ? `Your ${plan.name} plan allows ${limitLabel(plan.paidDrops)} live paid drops. Hide one, make this free, or upgrade.`
    : null;
}

async function ownPost(postId: string) {
  const session = await getSession();
  if (!session || !isObjectId(postId)) return null;
  const { posts } = await collections();
  const post = await posts.findOne({
    _id: new ObjectId(postId),
    creatorId: session.user.id,
  });
  return post ? { post, userId: session.user.id } : null;
}

export async function updatePost(
  postId: string,
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const owned = await ownPost(postId);
  if (!owned) return { message: "That post isn't yours to edit." };

  const parsed = readPost(formData);
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };

  const becomesPaid = parsed.data.price > 0 && owned.post.pricePaise === 0;
  if (becomesPaid && owned.post.status === "live") {
    const blocked = await paidDropBlocked(owned.userId, owned.post._id);
    if (blocked) return { errors: { price: blocked } };
  }

  const resolved = await resolveDelivery(
    owned.userId,
    parsed.data,
    owned.post.delivery,
  );
  if ("errors" in resolved) return { errors: resolved.errors };
  const { delivery } = resolved;

  const { posts } = await collections();
  const update: Partial<PostDoc> = {
    title: parsed.data.title,
    description: parsed.data.description,
    category: parsed.data.category as CategoryId,
    pricePaise: parsed.data.price * 100,
    tone: parsed.data.tone as ToneId,
    delivery,
    updatedAt: new Date(),
  };
  await posts.updateOne({ _id: owned.post._id }, { $set: update });

  const old = owned.post.delivery;
  if (
    old.kind === "file" &&
    (delivery.kind !== "file" || delivery.key !== old.key)
  ) {
    // Buyers who already unlocked keep access via the new delivery; the old object can go.
    await deleteObject(old.key).catch(() => undefined);
  }
  redirect("/dashboard");
}

export async function setPostStatus(
  postId: string,
  status: "live" | "hidden",
): Promise<{ message?: string }> {
  const owned = await ownPost(postId);
  if (!owned) return { message: "Not found" };
  if (status === "live" && owned.post.pricePaise > 0) {
    const blocked = await paidDropBlocked(owned.userId, owned.post._id);
    if (blocked) return { message: blocked };
  }
  const { posts } = await collections();
  await posts.updateOne(
    { _id: owned.post._id },
    { $set: { status, updatedAt: new Date() } },
  );
  refresh();
  return {};
}

export async function deletePost(
  postId: string,
): Promise<{ message?: string }> {
  const owned = await ownPost(postId);
  if (!owned) return { message: "Not found" };
  if (owned.post.unlocks > 0) {
    return {
      message:
        "People have unlocked this, so it can only be hidden — not deleted.",
    };
  }
  const { posts } = await collections();
  await posts.deleteOne({ _id: owned.post._id });
  if (owned.post.delivery.kind === "file" && features.uploads) {
    await deleteObject(owned.post.delivery.key).catch(() => undefined);
  }
  refresh();
  return {};
}
