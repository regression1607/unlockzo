import type { BlogCategory, BlogPost } from "./types";
import { post as accept_upi_payments_as_a_creator } from "./posts/accept-upi-payments-as-a-creator";
import { post as digital_product_ideas_for_creators } from "./posts/digital-product-ideas-for-creators";
import { post as gst_and_income_tax_for_influencers_india } from "./posts/gst-and-income-tax-for-influencers-india";
import { post as gumroad_alternatives_india } from "./posts/gumroad-alternatives-india";
import { post as how_to_make_money_as_an_influencer_in_india } from "./posts/how-to-make-money-as-an-influencer-in-india";
import { post as how_to_price_digital_products } from "./posts/how-to-price-digital-products";
import { post as link_in_bio_that_sells } from "./posts/link-in-bio-that-sells";
import { post as monetize_instagram_small_following } from "./posts/monetize-instagram-small-following";
import { post as passive_income_ideas_for_creators } from "./posts/passive-income-ideas-for-creators";
import { post as protect_digital_products_from_piracy } from "./posts/protect-digital-products-from-piracy";
import { post as sell_chatgpt_prompts } from "./posts/sell-chatgpt-prompts";
import { post as sell_digital_products_online_india } from "./posts/sell-digital-products-online-india";
import { post as sell_dsa_sheets_interview_prep } from "./posts/sell-dsa-sheets-interview-prep";
import { post as sell_notes_online_india } from "./posts/sell-notes-online-india";
import { post as youtube_income_beyond_adsense } from "./posts/youtube-income-beyond-adsense";

export type { BlogCategory, BlogPost } from "./types";

/**
 * To publish a post: add `posts/<slug>.ts`, import it above and add it to this list.
 * Listing pages sort newest first (ties keep this order); pagination, category pages,
 * the sitemap, RSS and llms.txt all update automatically.
 */
const ALL: BlogPost[] = [
  how_to_make_money_as_an_influencer_in_india,
  sell_digital_products_online_india,
  youtube_income_beyond_adsense,
  monetize_instagram_small_following,
  sell_chatgpt_prompts,
  sell_notes_online_india,
  sell_dsa_sheets_interview_prep,
  digital_product_ideas_for_creators,
  how_to_price_digital_products,
  accept_upi_payments_as_a_creator,
  gst_and_income_tax_for_influencers_india,
  link_in_bio_that_sells,
  passive_income_ideas_for_creators,
  gumroad_alternatives_india,
  protect_digital_products_from_piracy,
];

// Path segments that sit next to /blog/<slug> and must never be used as a post slug.
const RESERVED_SLUGS = new Set(["page", "category", "rss.xml"]);

export const POSTS: BlogPost[] = ALL.map((post, i) => ({ post, i }))
  .sort(
    (a, b) =>
      (b.post.updated ?? b.post.date).localeCompare(
        a.post.updated ?? a.post.date,
      ) || a.i - b.i,
  )
  .map(({ post }) => post);

{
  const seen = new Set<string>();
  for (const p of POSTS) {
    if (seen.has(p.slug)) throw new Error(`Duplicate blog slug: ${p.slug}`);
    if (RESERVED_SLUGS.has(p.slug))
      throw new Error(`Reserved blog slug: ${p.slug}`);
    seen.add(p.slug);
  }
}

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);

export const BLOG_PAGE_SIZE = 12;

export const BLOG_CATEGORIES: { slug: string; name: BlogCategory }[] = [
  { slug: "earning", name: "Earning" },
  { slug: "selling-digital-products", name: "Selling digital products" },
  { slug: "platforms-and-growth", name: "Platforms & growth" },
  { slug: "payments-and-tax", name: "Payments & tax" },
];

export const categorySlug = (name: BlogCategory) =>
  BLOG_CATEGORIES.find((c) => c.name === name)!.slug;

export const getCategory = (slug: string) =>
  BLOG_CATEGORIES.find((c) => c.slug === slug);

export const postsIn = (category?: BlogCategory) =>
  category ? POSTS.filter((p) => p.category === category) : POSTS;

export const pageCount = (count: number) =>
  Math.max(1, Math.ceil(count / BLOG_PAGE_SIZE));

/** One page of a listing, or null when the page number is out of range. */
export function paginate(posts: BlogPost[], page: number) {
  const pages = pageCount(posts.length);
  if (!Number.isInteger(page) || page < 1 || page > pages) return null;
  const start = (page - 1) * BLOG_PAGE_SIZE;
  return { items: posts.slice(start, start + BLOG_PAGE_SIZE), page, pages };
}

/** /blog, /blog/page/2, /blog/category/earning, /blog/category/earning/page/2 … */
export function listingPath(page: number, category?: string) {
  const base = category ? `/blog/category/${category}` : "/blog";
  return page <= 1 ? base : `${base}/page/${page}`;
}

/** Same-category posts first, then the rest — for "Keep reading". */
export function relatedPosts(post: BlogPost, limit = 3) {
  const others = POSTS.filter((p) => p.slug !== post.slug);
  return [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, limit);
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
