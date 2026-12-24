import type { Metadata } from "next";
import { BlogListing, listingMetadata } from "@/components/blog/blog-listing";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export const metadata: Metadata = listingMetadata({});

export default function BlogIndex() {
  return (
    <>
      <SiteHeader />
      <main className="pt-32 sm:pt-40">
        <BlogListing />
      </main>
      <SiteFooter />
    </>
  );
}
