import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Arrow, btn } from "@/components/ui/button";
import {
  CHECKED_ON,
  COMPETITORS,
  getCompetitor,
  UNLOCKZO_ROW,
} from "@/content/alternatives";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(
  props: PageProps<"/alternatives/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const c = getCompetitor(slug);
  if (!c) return { title: "Not found" };
  return pageMetadata({
    title: c.title,
    description: c.description,
    path: `/alternatives/${c.slug}`,
    keywords: c.keywords,
    image: `/alternatives/${c.slug}/opengraph-image`,
  });
}

const ROWS: { key: keyof typeof UNLOCKZO_ROW; label: string }[] = [
  { key: "fees", label: "Fee on each sale" },
  { key: "subscription", label: "Monthly price" },
  { key: "payouts", label: "Where the money goes" },
  { key: "upi", label: "UPI for Indian buyers" },
];

export default function AlternativePage(
  props: PageProps<"/alternatives/[slug]">,
) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AlternativePageContent {...props} />
    </Suspense>
  );
}

async function AlternativePageContent(
  props: PageProps<"/alternatives/[slug]">,
) {
  const { slug } = await props.params;
  const c = getCompetitor(slug);
  if (!c) notFound();

  const faq = [
    {
      q: `Is Unlockzo a good ${c.name} alternative in India?`,
      a: `If you sell digital products — notes, prompts, sheets, templates or code — to Indian buyers, yes: Unlockzo takes 0% commission, supports UPI and pays you through your own Razorpay. ${c.name} may suit you better if: ${c.chooseThemIf[0]!.replace(/\.$/, "").toLowerCase()}.`,
    },
    {
      q: `How much does ${c.name} charge?`,
      a: `According to ${c.name}'s own pages (checked ${CHECKED_ON}): ${c.fees}; ${c.subscription}. Fees change, so confirm on their pricing page.`,
    },
    {
      q: "Does Unlockzo take a commission?",
      a: "No. Unlockzo takes 0% of every sale on every plan. You pay Razorpay's standard gateway fee and an optional monthly plan (Free, ₹59, ₹199 or ₹599).",
    },
  ];

  const others = COMPETITORS.filter((o) => o.slug !== c.slug).slice(0, 4);

  return (
    <>
      <SiteHeader />
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Alternatives", path: "/alternatives" },
            { name: `${c.name} alternative`, path: `/alternatives/${c.slug}` },
          ]),
          faqJsonLd(faq),
        ]}
      />
      <main className="pt-32 sm:pt-40">
        <section className="mx-auto max-w-[1240px] px-6">
          <nav aria-label="Breadcrumb" className="text-[13px] text-mute">
            <Link href="/alternatives" className="hover:text-ink">
              Alternatives
            </Link>{" "}
            / {c.name}
          </nav>
          <h1 className="font-serif-tight mt-6 max-w-[18ch] text-[clamp(46px,6.6vw,96px)] leading-[1.02]">
            The {c.name} alternative for{" "}
            <span className="italic text-ember">Indian creators.</span>
          </h1>
          <p className="mt-7 max-w-[62ch] text-[18px] leading-relaxed text-ink/70">
            {c.description}
          </p>
        </section>

        <section className="mx-auto mt-16 max-w-[1240px] px-6">
          <div className="overflow-x-auto rounded-[24px] border border-ink/10">
            <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
              <caption className="sr-only">
                Unlockzo compared with {c.name}
              </caption>
              <thead>
                <tr className="border-b border-ink/10">
                  <th
                    scope="col"
                    className="w-[22%] p-5 font-normal text-mute"
                  />
                  <th
                    scope="col"
                    className="w-[39%] bg-ink p-5 text-[18px] font-medium text-paper"
                  >
                    Unlockzo
                  </th>
                  <th
                    scope="col"
                    className="w-[39%] p-5 text-[18px] font-medium"
                  >
                    {c.name}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr
                    key={r.key}
                    className="border-b border-ink/10 last:border-0"
                  >
                    <th
                      scope="row"
                      className="p-5 align-top font-normal text-mute"
                    >
                      {r.label}
                    </th>
                    <td className="bg-ink/[0.03] p-5 align-top text-ink">
                      {UNLOCKZO_ROW[r.key]}
                    </td>
                    <td className="p-5 align-top text-ink/75">{c[r.key]}</td>
                  </tr>
                ))}
                <tr>
                  <th
                    scope="row"
                    className="p-5 align-top font-normal text-mute"
                  >
                    Best known for
                  </th>
                  <td className="bg-ink/[0.03] p-5 align-top text-ink">
                    Selling digital products — files or links — with one link
                    per product, made for YouTube, Instagram and Telegram
                    audiences
                  </td>
                  <td className="p-5 align-top text-ink/75">{c.knownFor}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[13px] text-mute">
            {c.name} details from{" "}
            {c.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && ", "}
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener nofollow"
                  className="underline"
                >
                  {s.label}
                </a>
              </span>
            ))}{" "}
            — checked {CHECKED_ON}. Prices change; confirm on their site.
          </p>
        </section>

        <section className="mx-auto mt-24 grid max-w-[1240px] gap-6 px-6 lg:grid-cols-2">
          <div className="rounded-[24px] bg-ink p-9 text-paper">
            <h2 className="font-serif-tight text-[36px] leading-tight">
              Why creators switch to Unlockzo
            </h2>
            <ul className="mt-6 space-y-4 text-[16px] leading-relaxed text-paper/80">
              {c.whyUnlockzo.map((w) => (
                <li key={w} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[24px] border border-ink/10 p-9">
            <h2 className="font-serif-tight text-[36px] leading-tight">
              When {c.name} is the better fit
            </h2>
            <ul className="mt-6 space-y-4 text-[16px] leading-relaxed text-ink/75">
              {c.chooseThemIf.map((w) => (
                <li key={w} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" />
                  {w}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] text-mute">
              Unlockzo is built for digital products. It doesn&apos;t host video
              courses or book 1:1 calls, and today it connects Razorpay (PayU
              and Cashfree are coming).
            </p>
          </div>
        </section>

        <section className="mx-auto mt-24 max-w-[900px] px-6">
          <h2 className="font-serif-tight text-[clamp(32px,4vw,48px)]">
            Questions
          </h2>
          <div className="mt-6 divide-y divide-ink/10">
            {faq.map((f) => (
              <div key={f.q} className="py-6">
                <h3 className="text-[18px] font-medium">{f.q}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-ink/70">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/login?next=/dashboard/new"
              className={btn("primary", "lg")}
            >
              Start selling free <Arrow />
            </Link>
            <Link
              href="/blog/gumroad-alternatives-india"
              className={btn("outline", "lg")}
            >
              Read the full comparison
            </Link>
          </div>
        </section>

        <section className="mx-auto mt-28 mb-32 max-w-[1240px] px-6">
          <h2 className="label border-b border-ink/10 pb-4 text-mute">
            More comparisons
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/alternatives/${o.slug}`}
                className="rounded-full border border-ink/15 px-4 py-2 text-[14px] hover:border-ink"
              >
                {o.name} alternative
              </Link>
            ))}
            <Link
              href="/alternatives"
              className="rounded-full border border-ink/15 px-4 py-2 text-[14px] hover:border-ink"
            >
              All comparisons →
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
