import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { CHECKED_ON, COMPETITORS } from "@/content/alternatives";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const TITLE = "Best Gumroad, Topmate & Stan Store Alternatives for India";
const DESCRIPTION =
  "Compare Unlockzo with Gumroad, Topmate, SuperProfile, Instamojo, Graphy, Payhip, Stan Store, Lemon Squeezy and Linktree — fees, UPI and payouts for Indian creators.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/alternatives",
  image: "/alternatives/opengraph-image",
});

export default function AlternativesIndex() {
  return (
    <>
      <SiteHeader />
      <JsonLd
        data={[
          {
            "@type": "ItemList",
            name: TITLE,
            itemListElement: COMPETITORS.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: `Unlockzo vs ${c.name}`,
              url: absoluteUrl(`/alternatives/${c.slug}`),
            })),
          },
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Alternatives", path: "/alternatives" },
          ]),
        ]}
      />
      <main className="pt-32 sm:pt-40">
        <section className="mx-auto max-w-[1240px] px-6">
          <div className="label text-mute">Compare</div>
          <h1 className="font-serif-tight mt-5 max-w-[16ch] text-[clamp(48px,7vw,100px)]">
            Looking for an{" "}
            <span className="italic text-ember">alternative?</span>
          </h1>
          <p className="mt-7 max-w-[60ch] text-[17px] leading-relaxed text-ink/70">
            How Unlockzo compares with the platforms Indian creators usually try
            first — on fees, UPI and where your money goes. Figures come from
            each platform&apos;s own pricing pages, checked {CHECKED_ON}.
          </p>
        </section>
        <section className="mx-auto mt-16 mb-32 grid max-w-[1240px] gap-5 px-6 sm:grid-cols-2 lg:grid-cols-3">
          {COMPETITORS.map((c) => (
            <Link
              key={c.slug}
              href={`/alternatives/${c.slug}`}
              className="group flex flex-col justify-between gap-8 rounded-[22px] border border-ink/10 p-7 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-ink/30"
            >
              <div>
                <div className="label text-mute">Unlockzo vs</div>
                <h2 className="font-serif-tight mt-3 text-[40px] leading-none">
                  {c.name}
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-ink/65">
                  {c.summary}
                </p>
              </div>
              <span className="text-[14px] text-ink underline decoration-ember underline-offset-4">
                {c.name} alternative →
              </span>
            </Link>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
