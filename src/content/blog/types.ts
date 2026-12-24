/**
 * Blog posts live in the repo (not the database) so every page is prerendered as static
 * HTML at build time — the fastest possible thing for search engines and LLMs to crawl.
 *
 * `body` uses a small Markdown subset rendered by `src/components/blog/prose.tsx`:
 *   ## Heading 2        ### Heading 3
 *   paragraphs separated by a blank line
 *   - bullet item       1. numbered item
 *   > callout / tip (one paragraph)
 *   inline: **bold**, *italic*, `code`, [link text](/path-or-https-url)
 */
export type BlogCategory =
  | "Earning"
  | "Selling digital products"
  | "Platforms & growth"
  | "Payments & tax";

export type BlogPost = {
  slug: string;
  /** ≤ 65 characters, contains the main search phrase. */
  title: string;
  /** Meta description, 140–160 characters. */
  description: string;
  /** ISO date, e.g. "2026-12-24". */
  date: string;
  updated?: string;
  category: BlogCategory;
  /** Search phrases this post targets (primary first). */
  keywords: string[];
  readingMinutes: number;
  body: string;
  /** 3–5 questions; rendered on the page and as FAQPage structured data. */
  faq: { q: string; a: string }[];
};
