import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import { BlogListing, listingMetadata } from "@/components/blog/blog-listing";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { BLOG_CATEGORIES } from "@/content/blog";

export function generateStaticParams() {
  return BLOG_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/category/[category]">,
): Promise<Metadata> {
  return listingMetadata({ category: (await props.params).category });
}

export default function CategoryPage(
  props: PageProps<"/blog/category/[category]">,
) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CategoryPageContent {...props} />
    </Suspense>
  );
}

async function CategoryPageContent(
  props: PageProps<"/blog/category/[category]">,
) {
  const { category } = await props.params;
  return (
    <>
      <SiteHeader />
      <main className="pt-32 sm:pt-40">
        <BlogListing category={category} />
      </main>
      <SiteFooter />
    </>
  );
}
