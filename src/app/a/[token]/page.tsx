import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  PublicFooter,
  PublicHeader,
  PublicSkeleton,
} from "@/components/site/public-header";
import { Ticket } from "@/components/ticket";
import { Arrow, btn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { Reveal, Words } from "@/components/ui/motion";
import { entitlement } from "@/lib/billing";
import { getOrderByToken, toPublicPost } from "@/lib/data";
import { features } from "@/lib/env";
import { formatLabel, priceLabel, serial, shortDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Your drop",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const maskEmail = (email: string) => {
  const [user, domain] = email.split("@");
  return `${user!.slice(0, 2)}${"•".repeat(Math.max(1, Math.min(6, user!.length - 2)))}@${domain}`;
};

export default function AccessPage(props: PageProps<"/a/[token]">) {
  return (
    <Suspense fallback={<PublicSkeleton />}>
      <AccessPageContent {...props} />
    </Suspense>
  );
}

/** A buyer's private key to one drop. Works without an account. */
async function AccessPageContent(props: PageProps<"/a/[token]">) {
  const { token } = await props.params;
  const { new: isNew } = await props.searchParams;
  const found = await getOrderByToken(token);
  if (!found) notFound();

  const { order, creator } = found;
  const post = toPublicPost(found.post);
  const openLabel =
    post.format.kind === "link" ? `Open on ${post.format.host}` : "Download";

  return (
    <>
      <PublicHeader />
      <main className="mx-auto grid max-w-[1240px] items-start gap-14 px-6 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div>
          <div className="label flex items-center gap-2 text-moss">
            <Icon.check className="h-4 w-4" />{" "}
            {isNew
              ? "Unlocked just now"
              : `Unlocked ${order.paidAt ? shortDate(order.paidAt) : ""}`}
          </div>
          <h1 className="font-serif-tight mt-5 text-[clamp(52px,7vw,104px)]">
            <Words text="You're" />{" "}
            <span className="italic text-ember">
              <Words text="in." delay={0.1} />
            </span>
          </h1>
          <Reveal
            delay={0.15}
            className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink/70"
          >
            <b className="font-medium text-ink">{post.title}</b> by{" "}
            <Link
              href={`/${creator.handle}`}
              className="underline underline-offset-4"
            >
              {creator.name}
            </Link>{" "}
            is yours. Open it now, or come back to this page any time.
          </Reveal>

          <Reveal
            delay={0.25}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <a
              href={`/api/open/${token}`}
              target="_blank"
              rel="noopener noreferrer"
              className={btn("primary", "lg")}
            >
              {openLabel}
              {post.format.kind === "link" ? (
                <Icon.arrowUpRight className="h-4 w-4" />
              ) : (
                <Arrow />
              )}
            </a>
          </Reveal>

          <Reveal
            delay={0.35}
            className="mt-14 space-y-0 border-t border-ink/10"
          >
            {[
              [
                "Keep this page",
                "Bookmark it — this private link is your key. Anyone who has it can open the drop, so don't share it.",
              ],
              features.email
                ? [
                    "Check your inbox",
                    `We've also emailed this link to ${maskEmail(order.buyerEmail)}.`,
                  ]
                : [
                    "Lost it later?",
                    "Use “Find my purchases” with the same email to get your links back.",
                  ],
              [
                "Want a library?",
                `Sign in with Google as ${maskEmail(order.buyerEmail)} and everything you've bought shows up in one place.`,
              ],
            ].map(([title, body], i) => (
              <div
                key={title}
                className="flex gap-5 border-b border-ink/10 py-5"
              >
                <span className="font-mono text-[11px] text-mute">
                  0{i + 1}
                </span>
                <div>
                  <div className="text-[15px] font-medium">{title}</div>
                  <p className="mt-1 text-[14px] leading-relaxed text-ink/60">
                    {body}
                  </p>
                </div>
              </div>
            ))}
          </Reveal>
          <div className="mt-6 flex flex-wrap gap-5 text-[14px]">
            <Link href="/login?next=/library" className="underline-draw">
              Sign in to my library
            </Link>
            <Link href="/a" className="underline-draw">
              Find my purchases
            </Link>
          </div>
        </div>

        <Reveal y={50} delay={0.1} className="lg:sticky lg:top-10">
          <div className="rotate-[1.5deg]">
            <Ticket
              size="lg"
              title={post.title}
              category={post.category}
              price={priceLabel(order.amountPaise)}
              tone={post.tone}
              handle={creator.handle}
              serial={serial(post.serial)}
              format={formatLabel(post.format)}
            />
          </div>
        </Reveal>
      </main>
      <PublicFooter badge={!entitlement(creator).plan.features.removeBadge} />
    </>
  );
}
