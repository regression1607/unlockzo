import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import { BlogListing, listingMetadata } from "@/components/blog/blog-listing";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { pageCount, POSTS } from "@/content/blog";

export function generateStaticParams() {
  const params = Array.from(
    { length: pageCount(POSTS.length) - 1 },
    (_, i) => ({
      page: String(i + 2),
    }),
  );
  // Cache Components needs at least one entry; with a single page this one 404s.
  return params.length ? params : [{ page: "2" }];
}

export async function generateMetadata(
  props: PageProps<"/blog/page/[page]">,
): Promise<Metadata> {
  return listingMetadata({ page: (await props.params).page });
}

export default function BlogPage(props: PageProps<"/blog/page/[page]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BlogPageContent {...props} />
    </Suspense>
  );
}

async function BlogPageContent(props: PageProps<"/blog/page/[page]">) {
  const { page } = await props.params;
  return (
    <>
      <SiteHeader />
      <main className="pt-32 sm:pt-40">
        <BlogListing page={page} />
      </main>
      <SiteFooter />
    </>
  );
}
