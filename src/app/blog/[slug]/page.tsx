import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/blog/post-card";
import { headingsOf, Prose, stripInline } from "@/components/blog/prose";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Arrow, btn } from "@/components/ui/button";
import { formatDate, getPost, POSTS, relatedPosts } from "@/content/blog";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  faqJsonLd,
  ORGANIZATION_ID,
  pageMetadata,
} from "@/lib/seo";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return { title: "Not found" };
  const base = pageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: "article",
    keywords: post.keywords,
    image: `/blog/${post.slug}/opengraph-image`,
  });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      section: post.category,
      tags: post.keywords,
    },
  };
}

export default function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BlogPostPageContent {...props} />
    </Suspense>
  );
}

async function BlogPostPageContent(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();

  const url = absoluteUrl(`/blog/${post.slug}`);
  const toc = headingsOf(post.body);
  const words = stripInline(post.body).split(/\s+/).length;

  return (
    <>
      <SiteHeader />
      <JsonLd
        data={[
          {
            "@type": "BlogPosting",
            "@id": `${url}#article`,
            headline: post.title,
            description: post.description,
            url,
            mainEntityOfPage: url,
            image: `${url}/opengraph-image`,
            datePublished: post.date,
            dateModified: post.updated ?? post.date,
            articleSection: post.category,
            keywords: post.keywords.join(", "),
            wordCount: words,
            inLanguage: "en-IN",
            author: { "@id": ORGANIZATION_ID },
            publisher: { "@id": ORGANIZATION_ID },
          },
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          ...(post.faq.length ? [faqJsonLd(post.faq)] : []),
        ]}
      />
      <main className="pt-32 sm:pt-40">
        <article className="mx-auto max-w-[1240px] px-6">
          <nav aria-label="Breadcrumb" className="text-[13px] text-mute">
            <Link href="/blog" className="hover:text-ink">
              Blog
            </Link>{" "}
            / <span>{post.category}</span>
          </nav>
          <header className="mt-6 max-w-[900px]">
            <h1 className="font-serif-tight text-[clamp(44px,6.4vw,88px)] leading-[1.02]">
              {post.title}
            </h1>
            <p className="mt-7 max-w-[62ch] text-[19px] leading-relaxed text-ink/70">
              {post.description}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-mute">
              <span>By the Unlockzo team</span>
              <span aria-hidden>·</span>
              <time dateTime={post.updated ?? post.date}>
                {post.updated ? "Updated " : ""}
                {formatDate(post.updated ?? post.date)}
              </time>
              <span aria-hidden>·</span>
              <span>{post.readingMinutes} min read</span>
            </div>
          </header>

          <div className="mt-14 grid gap-14 border-t border-ink/10 pt-4 lg:grid-cols-[240px_minmax(0,720px)] lg:justify-between">
            {toc.length > 2 && (
              <aside className="hidden lg:block">
                <nav aria-label="On this page" className="sticky top-28 pt-12">
                  <div className="label text-mute">On this page</div>
                  <ol className="mt-4 space-y-2.5 text-[14px] leading-snug">
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="text-ink/60 transition-colors hover:text-ink"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>
            )}
            <div className="min-w-0 lg:col-start-2">
              <Prose source={post.body} />

              {post.faq.length > 0 && (
                <section className="mt-20 border-t border-ink/10 pt-12">
                  <h2 className="font-serif-tight text-[clamp(30px,3.6vw,42px)]">
                    Frequently asked questions
                  </h2>
                  <div className="mt-8 divide-y divide-ink/10">
                    {post.faq.map((f) => (
                      <details key={f.q} className="group py-5" open>
                        <summary className="cursor-pointer list-none text-[18px] font-medium">
                          {f.q}
                        </summary>
                        <p className="mt-3 text-[16px] leading-relaxed text-ink/70">
                          {f.a}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              <aside className="mt-20 rounded-[26px] bg-ink p-9 text-paper sm:p-12">
                <div className="label text-ember">Unlockzo</div>
                <p className="font-serif-tight mt-4 text-[clamp(30px,3.6vw,44px)] leading-[1.05]">
                  Sell what you know with one link.
                </p>
                <p className="mt-4 max-w-[48ch] text-[16px] leading-relaxed text-paper/70">
                  Notes, prompts, sheets or code — buyers pay by UPI straight
                  into your Razorpay. 0% commission, free to start.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/login?next=/dashboard/new"
                    className={btn("paper", "md")}
                  >
                    Start selling free <Arrow />
                  </Link>
                  <Link
                    href="/pricing"
                    className={btn(
                      "outline",
                      "md",
                      "border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink",
                    )}
                  >
                    See pricing
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </article>

        <section className="mx-auto mt-28 mb-32 max-w-[1240px] px-6">
          <h2 className="label border-b border-ink/10 pb-4 text-mute">
            Keep reading
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts(post).map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
