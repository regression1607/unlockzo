import { getPost, POSTS } from "@/content/blog";
import { ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Unlockzo blog";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getPost((await params).slug);
  return ogCard({
    eyebrow: post?.category ?? "Blog",
    title: post?.title ?? "The Unlockzo blog",
    chips: ["Free guide", `${post?.readingMinutes ?? 5} min read`],
    footer: "unlockzo.in/blog",
  });
}
