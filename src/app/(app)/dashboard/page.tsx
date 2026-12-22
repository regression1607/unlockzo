import { PageSkeleton } from "@/components/app/app-header";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyLink } from "@/components/app/copy-link";
import { PostActions } from "@/components/app/post-actions";
import { Ticket } from "@/components/ticket";
import { Arrow, btn, cn } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { Pagination, pageHref } from "@/components/pagination";
import { PAGE_SIZE } from "@/lib/constants";
import { collections } from "@/lib/mongo";
import {
  creatorTotals,
  listPostsPage,
  parsePage,
  toPublicPost,
} from "@/lib/data";
import { env, features } from "@/lib/env";
import { formatLabel, priceLabel, rupees, serial } from "@/lib/format";
import { requireProfile } from "@/lib/session";

export const metadata: Metadata = { title: "Your drops" };

export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardPageContent {...props} />
    </Suspense>
  );
}

async function DashboardPageContent(props: PageProps<"/dashboard">) {
  const { created, page: rawPage } = await props.searchParams;
  const { profile } = await requireProfile("/dashboard");
  const [list, totals] = await Promise.all([
    listPostsPage(profile.userId, {
      page: parsePage(rawPage),
      pageSize: PAGE_SIZE.dashboard,
    }),
    creatorTotals(profile.userId),
  ]);
  const posts = list.items.map(toPublicPost);
  const shareBase = `${env.SITE_URL.replace(/\/$/, "")}/${profile.handle}`;

  const freshDoc =
    typeof created === "string"
      ? await (
          await collections()
        ).posts.findOne({ creatorId: profile.userId, slug: created })
      : null;
  const fresh = freshDoc ? toPublicPost(freshDoc) : undefined;
  const firstName = profile.name.split(" ")[0];

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="label text-mute">Dashboard</div>
          <h1 className="font-serif-tight mt-4 text-[clamp(44px,6vw,84px)]">
            Hey {firstName}
            <span className="text-ember">.</span>
          </h1>
        </div>
        <Link href="/dashboard/new" className={btn("primary", "lg")}>
          New drop <Arrow />
        </Link>
      </div>

      {fresh && (
        <Reveal className="mt-10 flex flex-col gap-5 rounded-[22px] bg-moss p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <div className="label text-paper/60">It&apos;s live</div>
            <p className="mt-2 font-serif text-[28px] leading-tight">
              Copy this and paste it under your next video.
            </p>
          </div>
          <CopyLink
            big
            url={`${shareBase}/${fresh.slug}`}
            className="border-paper/20 sm:max-w-[420px]"
          />
        </Reveal>
      )}

      {!features.payments && (
        <p className="mt-8 rounded-2xl border border-dashed border-ink/25 px-5 py-4 text-[14px] text-ink/70">
          Paid checkout is off until Razorpay keys are added. Free drops work
          right now.
        </p>
      )}

      <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-ink/10 lg:grid-cols-4">
        {[
          ["Earned", rupees(totals.earnings), "after platform fee"],
          ["Unlocks", totals.unlocks.toLocaleString("en-IN"), "all time"],
          ["Page views", totals.views.toLocaleString("en-IN"), "across drops"],
          ["Live drops", String(totals.live), `of ${totals.total}`],
        ].map(([label, value, sub], i) => (
          <Reveal key={label} delay={i * 0.05} className="bg-paper p-6 sm:p-7">
            <dt className="label text-mute">{label}</dt>
            <dd className="font-serif-tight mt-4 text-[clamp(34px,4vw,52px)]">
              {value}
            </dd>
            <dd className="mt-2 text-[12px] text-mute">{sub}</dd>
          </Reveal>
        ))}
      </dl>

      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-ink/10 pb-4">
          <h2 className="font-serif text-[32px] leading-none">Drops</h2>
          <span className="font-mono text-[12px] text-mute">
            {totals.total} total
          </span>
        </div>

        {totals.total === 0 ? (
          <EmptyState handle={profile.handle} />
        ) : (
          <ul>
            {posts.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 6) * 0.04}>
                <li className="grid items-center gap-6 border-b border-ink/10 py-7 md:grid-cols-[260px_1fr]">
                  <Link
                    href={`/${profile.handle}/${p.slug}`}
                    className={cn(
                      "block transition-transform duration-500 ease-expo hover:-rotate-1",
                      p.status === "hidden" && "opacity-45 grayscale",
                    )}
                  >
                    <Ticket
                      size="sm"
                      title={p.title}
                      category={p.category}
                      price={priceLabel(p.pricePaise)}
                      tone={p.tone}
                      handle={profile.handle}
                      serial={serial(p.serial)}
                      format={formatLabel(p.format)}
                    />
                  </Link>
                  <div className="min-w-0 space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-[19px] leading-snug font-medium">
                        {p.title}
                      </h3>
                      <span
                        className={cn(
                          "label rounded-full px-2.5 py-1",
                          p.status === "live"
                            ? "bg-moss/10 text-moss"
                            : "bg-ink/10 text-mute",
                        )}
                      >
                        {p.status === "live" ? "Live" : "Hidden"}
                      </span>
                    </div>
                    <CopyLink url={`${shareBase}/${p.slug}`} />
                    <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-[12px] text-mute">
                      <span>{priceLabel(p.pricePaise)}</span>
                      <span>{p.views} views</span>
                      <span>{p.unlocks} unlocks</span>
                      <span>{rupees(p.earningsPaise)} earned</span>
                    </div>
                    <PostActions
                      id={p.id}
                      status={p.status}
                      unlocks={p.unlocks}
                    />
                  </div>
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
          href={pageHref("/dashboard")}
        />
      </section>
    </div>
  );
}

function EmptyState({ handle }: { handle: string }) {
  return (
    <div className="grid items-center gap-10 py-16 md:grid-cols-2">
      <div className="max-w-[300px] rotate-[-4deg] opacity-80">
        <Ticket
          size="sm"
          tone="paper"
          title="Your first drop goes here"
          category="prompts"
          price="₹—"
          handle={handle}
          serial="№ 001"
          format="PDF"
        />
      </div>
      <div>
        <p className="font-serif text-[34px] leading-tight">
          Nothing here yet.
        </p>
        <p className="mt-3 max-w-[40ch] text-[15px] text-ink/65">
          Pick one thing you&apos;ve already made — a prompt pack, your DSA
          sheet, a starter repo — and put a price on it. It takes about two
          minutes.
        </p>
        <Link href="/dashboard/new" className={btn("primary", "md", "mt-6")}>
          Make your first drop <Arrow />
        </Link>
      </div>
    </div>
  );
}
