import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { PostCard } from "@/components/blog/post-card";
import { POSTS } from "@/content/blog";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  ORGANIZATION_ID,
  pageMetadata,
  SITE_NAME,
} from "@/lib/seo";

const TITLE = "Creator Blog — Earn From What You Know";
const DESCRIPTION =
  "Practical guides for Indian creators: how influencers earn, selling notes, prompts and DSA sheets, pricing, UPI payments, GST and the best Gumroad alternatives.";

const base = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/blog",
});
export const metadata: Metadata = {
  ...base,
  alternates: {
    ...base.alternates,
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
};

const CATEGORIES = Array.from(new Set(POSTS.map((p) => p.category)));

export default function BlogIndex() {
  const [featured, ...rest] = POSTS;
  return (
    <>
      <SiteHeader />
      <main className="pt-32 sm:pt-40">
        <JsonLd
          data={[
            {
              "@type": "Blog",
              "@id": absoluteUrl("/blog#blog"),
              name: `${SITE_NAME} Blog`,
              description: DESCRIPTION,
              url: absoluteUrl("/blog"),
              inLanguage: "en-IN",
              publisher: { "@id": ORGANIZATION_ID },
              blogPost: POSTS.map((p) => ({
                "@type": "BlogPosting",
                headline: p.title,
                url: absoluteUrl(`/blog/${p.slug}`),
                datePublished: p.date,
                description: p.description,
              })),
            },
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog" },
            ]),
          ]}
        />
        <section className="mx-auto max-w-[1240px] px-6">
          <div className="label text-mute">The Unlockzo blog</div>
          <h1 className="font-serif-tight mt-5 max-w-[14ch] text-[clamp(52px,8vw,112px)]">
            Earn from what you <span className="italic text-ember">know.</span>
          </h1>
          <p className="mt-7 max-w-[58ch] text-[17px] leading-relaxed text-ink/70">
            Honest, practical guides for Indian creators — YouTubers,
            Instagrammers, teachers and coders — on turning knowledge into
            income with digital products, UPI and a single link.
          </p>
          <nav aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <a
                key={c}
                href={`#${c.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                className="rounded-full border border-ink/15 px-4 py-2 text-[13px] transition-colors hover:border-ink"
              >
                {c}
              </a>
            ))}
          </nav>
        </section>

        {featured && (
          <section className="mx-auto mt-16 max-w-[1240px] px-6">
            <Link
              href={`/blog/${featured.slug}`}
              className="group grid gap-8 rounded-[28px] bg-ink p-8 text-paper transition-transform duration-500 hover:-translate-y-1 sm:p-12 lg:grid-cols-[1.4fr_1fr]"
            >
              <div>
                <div className="label text-ember">
                  Start here · {featured.category}
                </div>
                <h2 className="font-serif-tight mt-5 text-[clamp(34px,4.4vw,58px)] leading-[1.04]">
                  {featured.title}
                </h2>
              </div>
              <div className="flex flex-col justify-between gap-6">
                <p className="text-[16px] leading-relaxed text-paper/70">
                  {featured.description}
                </p>
                <span className="text-[14px] text-paper/60">
                  {featured.readingMinutes} min read ·{" "}
                  <span className="text-paper underline decoration-ember underline-offset-4">
                    Read the guide →
                  </span>
                </span>
              </div>
            </Link>
          </section>
        )}

        {CATEGORIES.map((category) => {
          const posts = rest.filter((p) => p.category === category);
          if (!posts.length) return null;
          return (
            <section
              key={category}
              id={category.toLowerCase().replace(/[^a-z]+/g, "-")}
              className="mx-auto mt-24 max-w-[1240px] scroll-mt-28 px-6"
            >
              <h2 className="label border-b border-ink/10 pb-4 text-mute">
                {category}
              </h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((p) => (
                  <PostCard key={p.slug} post={p} />
                ))}
              </div>
            </section>
          );
        })}
        <div className="h-32" />
      </main>
      <SiteFooter />
    </>
  );
}
