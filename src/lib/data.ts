import "server-only";
import { ObjectId } from "mongodb";
import { hostLabel, type DropFormat } from "@/lib/format";
import {
  collections,
  type OrderDoc,
  type PostDoc,
  type ProfileDoc,
} from "@/lib/mongo";

/** Everything about a post that is safe to show anyone — never the link or file key. */
export type PublicPost = {
  id: string;
  slug: string;
  serial: number;
  title: string;
  description: string;
  category: string;
  pricePaise: number;
  tone: string;
  status: PostDoc["status"];
  format: DropFormat;
  views: number;
  unlocks: number;
  earningsPaise: number;
  createdAt: string;
};

export type PublicProfile = {
  handle: string;
  name: string;
  headline: string;
  bio: string;
  location: string;
  phone: string | null;
  links: ProfileDoc["links"];
  tone: string;
  image: string | null;
  createdAt: string;
};

export function toPublicPost(post: PostDoc): PublicPost {
  const d = post.delivery;
  return {
    id: post._id!.toHexString(),
    slug: post.slug,
    serial: post.serial,
    title: post.title,
    description: post.description,
    category: post.category,
    pricePaise: post.pricePaise,
    tone: post.tone,
    status: post.status,
    format:
      d.kind === "link"
        ? { kind: "link", host: hostLabel(d.url) }
        : {
            kind: "file",
            name: d.name,
            size: d.size,
            ext: d.name.split(".").pop() ?? "",
          },
    views: post.views,
    unlocks: post.unlocks,
    earningsPaise: post.earningsPaise,
    createdAt: post.createdAt.toISOString(),
  };
}

export function toPublicProfile(p: ProfileDoc): PublicProfile {
  return {
    handle: p.handle,
    name: p.name,
    headline: p.headline,
    bio: p.bio,
    location: p.location,
    phone: p.showPhone ? p.phone : null,
    links: p.links,
    tone: p.tone,
    image: p.image,
    createdAt: p.createdAt.toISOString(),
  };
}

export async function getProfileByHandle(handle: string) {
  const { profiles } = await collections();
  return profiles.findOne({ handle: handle.toLowerCase() });
}

export async function getPostByHandle(handle: string, slug: string) {
  const profile = await getProfileByHandle(handle);
  if (!profile) return null;
  const { posts } = await collections();
  const post = await posts.findOne({
    creatorId: profile.userId,
    slug: slug.toLowerCase(),
  });
  return post ? { profile, post } : null;
}

export async function listPosts(creatorId: string, { liveOnly = false } = {}) {
  const { posts } = await collections();
  return posts
    .find({ creatorId, ...(liveOnly ? { status: "live" as const } : {}) })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
}

export async function hasAccess(userId: string, post: PostDoc) {
  if (post.creatorId === userId) return true;
  const { orders } = await collections();
  return Boolean(
    await orders.findOne(
      { buyerId: userId, postId: post._id!, status: "paid" },
      { projection: { _id: 1 } },
    ),
  );
}

export async function getLibrary(buyerId: string) {
  const { orders, posts, profiles } = await collections();
  const paid = await orders
    .find({ buyerId, status: "paid" })
    .sort({ paidAt: -1 })
    .limit(500)
    .toArray();
  if (paid.length === 0) return [];

  const postDocs = await posts
    .find({ _id: { $in: paid.map((o) => o.postId) } })
    .toArray();
  const creatorIds = [...new Set(postDocs.map((p) => p.creatorId))];
  const creatorDocs = await profiles
    .find({ userId: { $in: creatorIds } })
    .toArray();

  const postById = new Map(postDocs.map((p) => [p._id!.toHexString(), p]));
  const creatorById = new Map(creatorDocs.map((c) => [c.userId, c]));

  return paid.flatMap((order) => {
    const post = postById.get(order.postId.toHexString());
    const creator = post && creatorById.get(post.creatorId);
    if (!post || !creator) return [];
    return [{ order, post, creator }];
  });
}

/**
 * Marks an order paid exactly once and credits the post. Safe to call from both the
 * Checkout callback and the webhook — whichever arrives second is a no-op.
 */
export async function markOrderPaid(
  match: Pick<OrderDoc, "razorpayOrderId"> | { _id: ObjectId },
  paymentId: string | null,
) {
  const { orders, posts } = await collections();
  const order = await orders.findOneAndUpdate(
    { ...match, status: "created" },
    {
      $set: {
        status: "paid",
        razorpayPaymentId: paymentId,
        paidAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
  if (!order) return false;
  await posts.updateOne(
    { _id: order.postId },
    { $inc: { unlocks: 1, earningsPaise: order.creatorPaise } },
  );
  return true;
}

export const isObjectId = (id: string) =>
  ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(id);
