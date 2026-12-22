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

export type Page<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

/** `?page=` → a positive integer (defaults to 1). */
export function parsePage(raw: string | string[] | undefined) {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : 1;
}

function pageMeta(requested: number, pageSize: number, total: number) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requested, totalPages);
  return { page, pageSize, total, totalPages, skip: (page - 1) * pageSize };
}

export async function listPostsPage(
  creatorId: string,
  {
    liveOnly = false,
    page = 1,
    pageSize = 12,
  }: { liveOnly?: boolean; page?: number; pageSize?: number },
): Promise<Page<PostDoc>> {
  const { posts } = await collections();
  const filter = {
    creatorId,
    ...(liveOnly ? { status: "live" as const } : {}),
  };
  const meta = pageMeta(page, pageSize, await posts.countDocuments(filter));
  const items = await posts
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(meta.skip)
    .limit(pageSize)
    .toArray();
  return {
    items,
    page: meta.page,
    pageSize,
    total: meta.total,
    totalPages: meta.totalPages,
  };
}

export async function countLivePosts(creatorId: string) {
  const { posts } = await collections();
  return posts.countDocuments({ creatorId, status: "live" });
}

/** Lifetime totals across every drop, independent of which page is being shown. */
export async function creatorTotals(creatorId: string) {
  const { posts } = await collections();
  const [row] = await posts
    .aggregate<{
      earnings: number;
      unlocks: number;
      views: number;
      live: number;
      total: number;
    }>([
      { $match: { creatorId } },
      {
        $group: {
          _id: null,
          earnings: { $sum: "$earningsPaise" },
          unlocks: { $sum: "$unlocks" },
          views: { $sum: "$views" },
          live: { $sum: { $cond: [{ $eq: ["$status", "live"] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
    ])
    .toArray();
  return row ?? { earnings: 0, unlocks: 0, views: 0, live: 0, total: 0 };
}

export async function morePosts(post: PostDoc, limit = 2) {
  const { posts } = await collections();
  return posts
    .find({
      creatorId: post.creatorId,
      status: "live",
      _id: { $ne: post._id! },
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

type Viewer = { id: string; email: string; emailVerified: boolean };

/** Orders owned by a signed-in user: bought while signed in, or as a guest with the same (verified) email. */
function ownedBy(viewer: Viewer) {
  return {
    status: "paid" as const,
    $or: [
      { buyerId: viewer.id },
      ...(viewer.emailVerified
        ? [{ buyerEmail: viewer.email.toLowerCase() }]
        : []),
    ],
  };
}

export async function hasAccess(viewer: Viewer, post: PostDoc) {
  if (post.creatorId === viewer.id) return true;
  const { orders } = await collections();
  return Boolean(
    await orders.findOne(
      { postId: post._id!, ...ownedBy(viewer) },
      { projection: { _id: 1 } },
    ),
  );
}

export async function getLibraryPage(
  viewer: Viewer,
  page: number,
  pageSize: number,
) {
  const { orders, posts, profiles } = await collections();
  // One row per drop, even if it was unlocked twice (e.g. as a guest and again signed in).
  const [result] = await orders
    .aggregate<{ items: OrderDoc[]; total: { n: number }[] }>([
      { $match: ownedBy(viewer) },
      { $sort: { paidAt: -1, _id: -1 } },
      { $group: { _id: "$postId", order: { $first: "$$ROOT" } } },
      { $replaceRoot: { newRoot: "$order" } },
      { $sort: { paidAt: -1, _id: -1 } },
      {
        $facet: {
          items: [{ $skip: (page - 1) * pageSize }, { $limit: pageSize }],
          total: [{ $count: "n" }],
        },
      },
    ])
    .toArray();

  const total = result?.total[0]?.n ?? 0;
  const meta = pageMeta(page, pageSize, total);
  let paid = result?.items ?? [];
  if (meta.page !== page && total > 0)
    return getLibraryPage(viewer, meta.page, pageSize);

  const postDocs = await posts
    .find({ _id: { $in: paid.map((o) => o.postId) } })
    .toArray();
  const creatorDocs = await profiles
    .find({ userId: { $in: [...new Set(postDocs.map((p) => p.creatorId))] } })
    .toArray();
  const postById = new Map(postDocs.map((p) => [p._id!.toHexString(), p]));
  const creatorById = new Map(creatorDocs.map((c) => [c.userId, c]));

  paid = paid.filter((o) => postById.has(o.postId.toHexString()));
  const items = paid.flatMap((order) => {
    const post = postById.get(order.postId.toHexString())!;
    const creator = creatorById.get(post.creatorId);
    return creator ? [{ order, post, creator }] : [];
  });
  return {
    items,
    page: meta.page,
    pageSize,
    total,
    totalPages: meta.totalPages,
  };
}

export async function getOrderByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const { orders, posts, profiles } = await collections();
  const order = await orders.findOne({ accessToken: token, status: "paid" });
  if (!order) return null;
  const post = await posts.findOne({ _id: order.postId });
  if (!post) return null;
  const creator = await profiles.findOne({ userId: post.creatorId });
  return creator ? { order, post, creator } : null;
}

/**
 * Marks an order paid exactly once and credits the post. Safe to call from both the
 * Checkout callback and the webhook — whichever arrives second gets null.
 * Returns what's needed to email the buyer their access link.
 */
export async function markOrderPaid(
  match: Pick<OrderDoc, "razorpayOrderId"> | { _id: ObjectId },
  paymentId: string | null,
) {
  const { orders, posts, profiles } = await collections();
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
  if (!order) return null;
  const post = await posts.findOneAndUpdate(
    { _id: order.postId },
    { $inc: { unlocks: 1, earningsPaise: order.creatorPaise } },
  );
  const creator = post
    ? await profiles.findOne({ userId: post.creatorId })
    : null;
  return {
    to: order.buyerEmail,
    token: order.accessToken,
    title: post?.title ?? "your drop",
    creator: creator?.name ?? "the creator",
  };
}

export const isObjectId = (id: string) =>
  ObjectId.isValid(id) && /^[a-f\d]{24}$/i.test(id);
