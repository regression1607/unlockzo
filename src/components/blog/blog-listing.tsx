import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/blog/post-card";
import { JsonLd } from "@/components/seo/json-ld";
import { cn } from "@/components/ui/button";
import {
  BLOG_CATEGORIES,
  BLOG_PAGE_SIZE,
  getCategory,
  listingPath,
  paginate,
  postsIn,
} from "@/content/blog";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  ORGANIZATION_ID,
  pageMetadata,
  SITE_NAME,
} from "@/lib/seo";

const BLOG_DESCRIPTION =
  "Practical guides for Indian creators: how influencers earn, selling notes, prompts and DSA sheets, pricing, UPI payments, GST and the best Gumroad alternatives.";

export type ListingParams = { page?: string; category?: string };

/** Resolves a listing URL to its data; null → 404. */
function resolve({ page = "1", category }: ListingParams) {
  const cat = category ? getCategory(category) : undefined;
  if (category && !cat) return null;
  const n = Number(page);
  const data = paginate(postsIn(cat?.name), n);
  return data ? { ...data, cat } : null;
}

export function listingMetadata(params: ListingParams): Metadata {
  const r = resolve(params);
  if (!r) return { title: "Not found", robots: { index: false } };
  const pageSuffix = r.page > 1 ? ` — Page ${r.page}` : "";
  const title = r.cat
    ? `${r.cat.name} Guides for Creators${pageSuffix}`
    : `Creator Blog — Earn From What You Know${pageSuffix}`;
  const description = r.cat
    ? `Unlockzo guides on ${r.cat.name.toLowerCase()} for Indian creators: practical steps, ₹ examples and checklists.${r.page > 1 ? ` Page ${r.page} of ${r.pages}.` : ""}`
    : `${BLOG_DESCRIPTION}${r.page > 1 ? ` Page ${r.page} of ${r.pages}.` : ""}`;
  const base = pageMetadata({
    title,
    description,
    path: listingPath(r.page, r.cat?.slug),
    image: "/blog/opengraph-image",
    imageAlt: "The Unlockzo blog — guides for Indian creators",
  });
  return {
    ...base,
    alternates: {
      ...base.alternates,
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
  };
}

export function BlogListing(params: ListingParams) {
  const r = resolve(params);
  if (!r) notFound();
  const { items, page, pages, cat } = r;
  const showFeatured = !cat && page === 1;
  const [featured, ...rest] = items;
  const grid = showFeatured ? rest : items;
  const path = listingPath(page, cat?.slug);

  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "CollectionPage",
            "@id": `${absoluteUrl(path)}#page`,
            name: cat ? `${cat.name} — ${SITE_NAME} Blog` : `${SITE_NAME} Blog`,
            url: absoluteUrl(path),
            inLanguage: "en-IN",
            isPartOf: {
              "@type": "Blog",
              name: `${SITE_NAME} Blog`,
              url: absoluteUrl("/blog"),
            },
            publisher: { "@id": ORGANIZATION_ID },
            mainEntity: {
              "@type": "ItemList",
              itemListElement: items.map((p, i) => ({
                "@type": "ListItem",
                position: (page - 1) * BLOG_PAGE_SIZE + i + 1,
                url: absoluteUrl(`/blog/${p.slug}`),
                name: p.title,
              })),
            },
          },
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            ...(cat
              ? [{ name: cat.name, path: listingPath(1, cat.slug) }]
              : []),
            ...(page > 1 ? [{ name: `Page ${page}`, path }] : []),
          ]),
        ]}
      />

      <section className="mx-auto max-w-[1240px] px-6">
        <div className="label text-mute">
          {cat ? (
            <>
              <Link href="/blog" className="hover:text-ink">
                Blog
              </Link>{" "}
              / {cat.name}
            </>
          ) : (
            "The Unlockzo blog"
          )}
          {page > 1 && ` · Page ${page} of ${pages}`}
        </div>
        <h1 className="font-serif-tight mt-5 max-w-[14ch] text-[clamp(52px,8vw,112px)]">
          {cat ? (
            cat.name
          ) : (
            <>
              Earn from what you{" "}
              <span className="italic text-ember">know.</span>
            </>
          )}
        </h1>
        {page === 1 && (
          <p className="mt-7 max-w-[58ch] text-[17px] leading-relaxed text-ink/70">
            Honest, practical guides for Indian creators — YouTubers,
            Instagrammers, teachers and coders — on turning knowledge into
            income with digital products, UPI and a single link.
          </p>
        )}
        <nav aria-label="Categories" className="mt-10 flex flex-wrap gap-2">
          {[{ slug: "", name: "All guides" }, ...BLOG_CATEGORIES].map((c) => {
            const active = (cat?.slug ?? "") === c.slug;
            return (
              <Link
                key={c.slug || "all"}
                href={listingPath(1, c.slug || undefined)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-2 text-[13px] transition-colors",
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/15 hover:border-ink",
                )}
              >
                {c.name}
              </Link>
            );
          })}
        </nav>
      </section>

      {showFeatured && featured && (
        <section className="mx-auto mt-14 max-w-[1240px] px-6">
          <Link
            href={`/blog/${featured.slug}`}
            className="group grid gap-8 rounded-[28px] bg-ink p-8 text-paper transition-transform duration-500 hover:-translate-y-1 sm:p-12 lg:grid-cols-[1.4fr_1fr]"
          >
            <div>
              <div className="label text-ember">
                Latest · {featured.category}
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

      <section className="mx-auto mt-10 max-w-[1240px] px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>

      {pages > 1 && (
        <BlogPagination page={page} pages={pages} category={cat?.slug} />
      )}
      <div className="h-28" />
    </>
  );
}

/** Real links (not buttons) so crawlers can follow every page. */
function BlogPagination({
  page,
  pages,
  category,
}: {
  page: number;
  pages: number;
  category?: string;
}) {
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1,
  );
  const item =
    "grid h-11 min-w-11 place-items-center rounded-full px-4 text-[14px] transition-colors";
  return (
    <nav
      aria-label="Blog pages"
      className="mx-auto mt-16 flex max-w-[1240px] flex-wrap items-center justify-center gap-2 px-6"
    >
      {page > 1 ? (
        <Link
          href={listingPath(page - 1, category)}
          rel="prev"
          className={cn(item, "border border-ink/15 hover:border-ink")}
        >
          ← Newer
        </Link>
      ) : null}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - nums[i - 1]! > 1 && (
            <span className="text-mute">…</span>
          )}
          <Link
            href={listingPath(n, category)}
            aria-current={n === page ? "page" : undefined}
            className={cn(
              item,
              n === page
                ? "bg-ink text-paper"
                : "border border-ink/15 hover:border-ink",
            )}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages ? (
        <Link
          href={listingPath(page + 1, category)}
          rel="next"
          className={cn(item, "border border-ink/15 hover:border-ink")}
        >
          Older →
        </Link>
      ) : null}
    </nav>
  );
}
