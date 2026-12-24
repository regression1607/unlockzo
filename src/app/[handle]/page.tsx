import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CreatorCard } from "@/components/creator-card";
import {
  PublicFooter,
  PublicHeader,
  PublicSkeleton,
} from "@/components/site/public-header";
import { Ticket } from "@/components/ticket";
import { Reveal, Words } from "@/components/ui/motion";
import {
  getProfileByHandle,
  listPostsPage,
  parsePage,
  toPublicPost,
  toPublicProfile,
} from "@/lib/data";
import { formatLabel, priceLabel, serial } from "@/lib/format";
import { Pagination, pageHref } from "@/components/pagination";
import { PAGE_SIZE } from "@/lib/constants";
import { entitlement } from "@/lib/billing";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const clean = (raw: string) =>
  decodeURIComponent(raw).replace(/^@/, "").toLowerCase();

export async function generateMetadata(
  props: PageProps<"/[handle]">,
): Promise<Metadata> {
  const { handle } = await props.params;
  const profile = await getProfileByHandle(clean(handle));
  if (!profile) return { title: "Not found", robots: { index: false } };
  return pageMetadata({
    title: `${profile.name} (@${profile.handle}) — notes, prompts & resources`,
    description: (
      profile.headline ||
      profile.bio ||
      `Everything ${profile.name} sells on Unlockzo.`
    ).slice(0, 160),
    path: `/${profile.handle}`,
    type: "profile",
    // Versioned so WhatsApp/LinkedIn re-fetch the card after the creator edits it.
    image: `/${profile.handle}/opengraph-image?v=${profile.updatedAt.getTime().toString(36)}`,
    imageAlt: `${profile.name} on Unlockzo`,
  });
}

export default function CreatorPage(props: PageProps<"/[handle]">) {
  return (
    <Suspense fallback={<PublicSkeleton />}>
      <CreatorPageContent {...props} />
    </Suspense>
  );
}

async function CreatorPageContent(props: PageProps<"/[handle]">) {
  const { handle } = await props.params;
  const { page } = await props.searchParams;
  const doc = await getProfileByHandle(clean(handle));
  if (!doc) notFound();

  const profile = toPublicProfile(doc);
  const list = await listPostsPage(doc.userId, {
    liveOnly: true,
    page: parsePage(page),
    pageSize: PAGE_SIZE.creator,
  });
  const posts = list.items.map(toPublicPost);

  return (
    <>
      <PublicHeader />
      <JsonLd
        data={[
          {
            "@type": "ProfilePage",
            url: absoluteUrl(`/${profile.handle}`),
            mainEntity: {
              "@type": "Person",
              name: profile.name,
              alternateName: `@${profile.handle}`,
              description: profile.headline || profile.bio || undefined,
              image: profile.image ?? undefined,
              url: absoluteUrl(`/${profile.handle}`),
              sameAs: Object.values(profile.links).filter(Boolean),
            },
          },
          breadcrumbJsonLd([
            { name: "Unlockzo", path: "/" },
            { name: profile.name, path: `/${profile.handle}` },
          ]),
        ]}
      />
      <main className="mx-auto grid max-w-[1240px] gap-16 px-6 pt-10 lg:grid-cols-[380px_1fr] lg:gap-24">
        <div className="lg:sticky lg:top-10 lg:self-start">
          <Reveal y={40} className="mx-auto max-w-[340px] lg:max-w-none">
            <CreatorCard
              data={{
                handle: profile.handle,
                name: profile.name,
                headline: profile.headline,
                location: profile.location,
                phone: profile.phone,
                image: profile.image,
                tone: profile.tone,
                links: profile.links,
                since: `EST. ${new Date(profile.createdAt).getFullYear()}`,
                drops: list.total,
              }}
            />
          </Reveal>
        </div>

        <div>
          {profile.bio && (
            <Reveal className="font-serif text-[clamp(26px,2.6vw,36px)] leading-[1.15] text-pretty">
              {profile.bio}
            </Reveal>
          )}

          <div className="mt-16 flex items-baseline justify-between border-b border-ink/10 pb-4">
            <h1 className="font-serif text-[clamp(36px,4vw,52px)] leading-none">
              <Words text="Drops" inView />
            </h1>
            <span className="font-mono text-[12px] text-mute">
              {list.total} available
            </span>
          </div>

          {list.total === 0 ? (
            <p className="py-16 text-[16px] text-mute">
              Nothing on sale yet — check back soon.
            </p>
          ) : (
            <ul className="mt-10 grid gap-8 xl:grid-cols-2">
              {posts.map((p, i) => (
                <Reveal key={p.id} delay={Math.min(i, 6) * 0.06}>
                  <li>
                    <Link
                      href={`/${profile.handle}/${p.slug}`}
                      className="group block transition-transform duration-700 ease-expo hover:-translate-y-1.5 hover:-rotate-[0.8deg]"
                    >
                      <Ticket
                        title={p.title}
                        category={p.category}
                        price={priceLabel(p.pricePaise)}
                        tone={p.tone}
                        handle={profile.handle}
                        serial={serial(p.serial)}
                        format={formatLabel(p.format)}
                      />
                      {p.description && (
                        <p className="mt-4 line-clamp-2 px-1 text-[14px] leading-relaxed text-ink/60">
                          {p.description}
                        </p>
                      )}
                    </Link>
                  </li>
                </Reveal>
              ))}
            </ul>
          )}
          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            total={list.total}
            pageSize={list.pageSize}
            href={pageHref(`/${profile.handle}`)}
          />
        </div>
      </main>
      <PublicFooter badge={!entitlement(doc).plan.features.removeBadge} />
    </>
  );
}
