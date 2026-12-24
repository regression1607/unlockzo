import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { COMPETITORS } from "@/content/alternatives";
import {
  BLOG_CATEGORIES,
  listingPath,
  pageCount,
  POSTS,
  postsIn,
} from "@/content/blog";
import { collections } from "@/lib/mongo";
import { absoluteUrl } from "@/lib/seo";

const LEGAL = ["terms", "privacy", "refunds", "contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const latestPost = POSTS.map((p) => p.updated ?? p.date)
    .sort()
    .at(-1);
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/pricing"), changeFrequency: "monthly", priority: 0.9 },
    {
      url: absoluteUrl("/blog"),
      lastModified: latestPost,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/alternatives"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // Every listing page (all posts and each category), so deep posts stay reachable.
    ...[undefined, ...BLOG_CATEGORIES].flatMap((c) =>
      Array.from(
        { length: pageCount(postsIn(c?.name).length) },
        (_, i) => i + 1,
      )
        .filter((n) => c || n > 1)
        .map((n) => ({
          url: absoluteUrl(listingPath(n, c?.slug)),
          lastModified: latestPost,
          changeFrequency: "weekly" as const,
          priority: n === 1 ? 0.6 : 0.4,
        })),
    ),
    ...POSTS.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updated ?? p.date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...COMPETITORS.map((c) => ({
      url: absoluteUrl(`/alternatives/${c.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...LEGAL.map((d) => ({
      url: absoluteUrl(`/legal/${d}`),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];

  // Public creator cards and their live drops. Never let a database hiccup break the sitemap.
  await connection();
  try {
    const { profiles, posts } = await collections();
    const [cards, drops] = await Promise.all([
      profiles
        .find({}, { projection: { userId: 1, handle: 1, updatedAt: 1 } })
        .limit(20_000)
        .toArray(),
      posts
        .find(
          { status: "live" },
          { projection: { creatorId: 1, slug: 1, updatedAt: 1 } },
        )
        .limit(30_000)
        .toArray(),
    ]);
    const handleOf = new Map(cards.map((c) => [c.userId, c.handle]));
    for (const c of cards) {
      entries.push({
        url: absoluteUrl(`/${c.handle}`),
        lastModified: c.updatedAt,
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }
    for (const d of drops) {
      const handle = handleOf.get(d.creatorId);
      if (!handle) continue;
      entries.push({
        url: absoluteUrl(`/${handle}/${d.slug}`),
        lastModified: d.updatedAt,
        changeFrequency: "weekly",
        priority: 0.5,
      });
    }
  } catch (error) {
    console.error("sitemap: skipped creator pages", error);
  }
  return entries;
}
