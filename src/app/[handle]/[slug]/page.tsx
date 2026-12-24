import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { BuyButton } from "@/components/app/buy-button";
import {
  PublicFooter,
  PublicHeader,
  PublicSkeleton,
} from "@/components/site/public-header";
import { Ticket } from "@/components/ticket";
import { Icon } from "@/components/ui/icons";
import { Reveal, Words } from "@/components/ui/motion";
import { categoryLabel, toneOf } from "@/lib/constants";
import {
  getPostByHandle,
  hasAccess,
  morePosts,
  toPublicPost,
} from "@/lib/data";
import { fileSize, formatLabel, priceLabel, serial } from "@/lib/format";
import { collections } from "@/lib/mongo";
import { getSession } from "@/lib/session";
import { canUnlock, entitlement } from "@/lib/billing";
import { getConnection } from "@/lib/gateway";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const clean = (raw: string) =>
  decodeURIComponent(raw).replace(/^@/, "").toLowerCase();

export async function generateMetadata(
  props: PageProps<"/[handle]/[slug]">,
): Promise<Metadata> {
  const { handle, slug } = await props.params;
  const found = await getPostByHandle(clean(handle), slug);
  if (!found || found.post.status !== "live")
    return { title: "Not found", robots: { index: false } };
  const { post, profile } = found;
  const description =
    post.description.slice(0, 160) ||
    `${categoryLabel(post.category)} by ${profile.name} · ${priceLabel(post.pricePaise)}`;
  return pageMetadata({
    title: `${post.title} — ${profile.name}`,
    description,
    path: `/${profile.handle}/${post.slug}`,
    // Versioned so WhatsApp/LinkedIn re-fetch the ticket after the drop is edited.
    image: `/${profile.handle}/${post.slug}/opengraph-image?v=${post.updatedAt.getTime().toString(36)}`,
    imageAlt: `${post.title} by ${profile.name}`,
  });
}

export default function PostPage(props: PageProps<"/[handle]/[slug]">) {
  return (
    <Suspense fallback={<PublicSkeleton />}>
      <PostPageContent {...props} />
    </Suspense>
  );
}

async function PostPageContent(props: PageProps<"/[handle]/[slug]">) {
  const { handle, slug } = await props.params;
  const found = await getPostByHandle(clean(handle), slug);
  if (!found) notFound();
  const { post: doc, profile } = found;

  const session = await getSession();
  const isOwner = session?.user.id === doc.creatorId;
  if (doc.status !== "live" && !isOwner) notFound();

  const unlocked = session ? await hasAccess(session.user, doc) : false;
  const isPaid = doc.pricePaise > 0;
  const [allowed, conn] = await Promise.all([
    unlocked || isOwner ? true : canUnlock(doc.creatorId, doc._id!, isPaid),
    isPaid && !unlocked && !isOwner ? getConnection(doc.creatorId) : null,
  ]);
  const unavailable = !allowed
    ? "Temporarily unavailable — check back soon."
    : isPaid && !unlocked && !isOwner && conn?.status !== "active"
      ? "The creator hasn't switched on payments yet."
      : undefined;
  const post = toPublicPost(doc);
  const path = `/${profile.handle}/${post.slug}`;
  const more = (await morePosts(doc, 2)).map(toPublicPost);

  if (!isOwner) {
    const { posts } = await collections();
    after(() => posts.updateOne({ _id: doc._id }, { $inc: { views: 1 } }));
  }

  const tone = toneOf(post.tone);
  const facts: [string, string][] = [
    [
      "Format",
      post.format.kind === "file" ? post.format.ext.toUpperCase() : "Link",
    ],
    post.format.kind === "file"
      ? ["Size", fileSize(post.format.size)]
      : ["Hosted on", post.format.host],
    ["Category", categoryLabel(post.category)],
    ["Access", "Instant · private link, no account"],
  ];

  return (
    <>
      <PublicHeader />
      {post.status === "live" && (
        <JsonLd
          data={[
            {
              "@type": "Product",
              name: post.title,
              description: post.description || undefined,
              category: categoryLabel(post.category),
              url: absoluteUrl(path),
              image: absoluteUrl(`${path}/opengraph-image`),
              brand: { "@type": "Brand", name: profile.name },
              offers: {
                "@type": "Offer",
                price: (post.pricePaise / 100).toFixed(2),
                priceCurrency: "INR",
                availability: allowed
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
                url: absoluteUrl(path),
                seller: { "@type": "Person", name: profile.name },
              },
            },
            breadcrumbJsonLd([
              { name: "Unlockzo", path: "/" },
              { name: profile.name, path: `/${profile.handle}` },
              { name: post.title, path },
            ]),
          ]}
        />
      )}
      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-[70%] opacity-[0.14] [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_60%,transparent)]"
            style={{
              background: `radial-gradient(60% 80% at 70% 0%, ${tone.bg}, transparent 70%)`,
            }}
          />
          <div className="relative mx-auto grid max-w-[1240px] gap-14 px-6 pt-10 pb-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
            <div>
              {doc.status !== "live" && (
                <div className="label mb-6 inline-block rounded-full bg-ink px-3 py-1.5 text-paper">
                  Hidden — only you can see this
                </div>
              )}
              <Reveal y={50} className="[perspective:1000px]">
                <div className="-rotate-[1.2deg]">
                  <Ticket
                    size="lg"
                    title={post.title}
                    category={post.category}
                    price={priceLabel(post.pricePaise)}
                    tone={post.tone}
                    handle={profile.handle}
                    serial={serial(post.serial)}
                    format={formatLabel(post.format)}
                  />
                </div>
              </Reveal>

              <Reveal delay={0.15} className="mt-14">
                <Link
                  href={`/${profile.handle}`}
                  className="group inline-flex items-center gap-3"
                >
                  {profile.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.image}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className="grid h-11 w-11 place-items-center rounded-full font-serif text-[18px]"
                      style={{
                        background: toneOf(profile.tone).bg,
                        color: toneOf(profile.tone).fg,
                      }}
                    >
                      {profile.name.slice(0, 1)}
                    </span>
                  )}
                  <span>
                    <span className="block text-[15px] font-medium group-hover:underline">
                      {profile.name}
                    </span>
                    <span className="block font-mono text-[12px] text-mute">
                      @{profile.handle}
                    </span>
                  </span>
                </Link>
              </Reveal>

              <h1 className="font-serif-tight mt-8 text-[clamp(40px,5vw,72px)] text-balance">
                <Words text={post.title} stagger={0.035} delay={0.1} />
              </h1>
              {post.description && (
                <Reveal
                  delay={0.25}
                  className="mt-8 max-w-[62ch] text-[17px] leading-relaxed whitespace-pre-line text-ink/75"
                >
                  {post.description}
                </Reveal>
              )}
            </div>

            <div className="lg:pt-4">
              <Reveal
                delay={0.2}
                className="rounded-[26px] bg-paper p-7 shadow-[0_0_0_1px_rgba(22,21,18,.08),0_40px_80px_-50px_rgba(22,21,18,.55)] lg:sticky lg:top-8 sm:p-9"
              >
                <div className="flex items-baseline justify-between">
                  <span className="label text-mute">
                    {post.pricePaise === 0 ? "Free" : "One-time price"}
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px] text-mute">
                    <Icon.lock className="h-3.5 w-3.5" /> Locked until you
                    unlock
                  </span>
                </div>
                <div className="font-serif-tight mt-4 text-[clamp(64px,7vw,96px)]">
                  {priceLabel(post.pricePaise)}
                </div>

                <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
                  {facts.map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between gap-6 py-3.5 text-[14px]"
                    >
                      <dt className="text-mute">{k}</dt>
                      <dd className="truncate text-right font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-8">
                  <BuyButton
                    postId={post.id}
                    priceText={priceLabel(post.pricePaise)}
                    isFree={post.pricePaise === 0}
                    mode={
                      isOwner
                        ? "owner"
                        : unlocked
                          ? "unlocked"
                          : session
                            ? "buy"
                            : "guest"
                    }
                    loginHref={`/login?next=${encodeURIComponent(path)}`}
                    editHref={`/dashboard/posts/${post.id}`}
                    unavailable={unavailable}
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {more.length > 0 && (
          <section className="mx-auto mt-24 max-w-[1240px] px-6">
            <div className="flex items-baseline justify-between border-b border-ink/10 pb-4">
              <h2 className="font-serif text-[36px] leading-none">
                More from {profile.name.split(" ")[0]}
              </h2>
              <Link
                href={`/${profile.handle}`}
                className="underline-draw text-[14px]"
              >
                See all
              </Link>
            </div>
            <ul className="mt-10 grid gap-8 md:grid-cols-2">
              {more.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08}>
                  <Link
                    href={`/${profile.handle}/${p.slug}`}
                    className="block transition-transform duration-700 ease-expo hover:-translate-y-1.5 hover:-rotate-[0.8deg]"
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
                  </Link>
                </Reveal>
              ))}
            </ul>
          </section>
        )}
      </main>
      <PublicFooter badge={!entitlement(profile).plan.features.removeBadge} />
    </>
  );
}
