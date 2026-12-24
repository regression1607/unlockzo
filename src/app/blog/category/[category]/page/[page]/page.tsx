import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import { BlogListing, listingMetadata } from "@/components/blog/blog-listing";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { BLOG_CATEGORIES, pageCount, postsIn } from "@/content/blog";

export function generateStaticParams() {
  const params = BLOG_CATEGORIES.flatMap((c) =>
    Array.from({ length: pageCount(postsIn(c.name).length) - 1 }, (_, i) => ({
      category: c.slug,
      page: String(i + 2),
    })),
  );
  // Cache Components needs at least one entry; until a category has a 2nd page this one 404s.
  return params.length
    ? params
    : [{ category: BLOG_CATEGORIES[0]!.slug, page: "2" }];
}

export async function generateMetadata(
  props: PageProps<"/blog/category/[category]/page/[page]">,
): Promise<Metadata> {
  return listingMetadata(await props.params);
}

export default function CategoryPagedPage(
  props: PageProps<"/blog/category/[category]/page/[page]">,
) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CategoryPagedContent {...props} />
    </Suspense>
  );
}

async function CategoryPagedContent(
  props: PageProps<"/blog/category/[category]/page/[page]">,
) {
  const { category, page } = await props.params;
  return (
    <>
      <SiteHeader />
      <main className="pt-32 sm:pt-40">
        <BlogListing category={category} page={page} />
      </main>
      <SiteFooter />
    </>
  );
}
