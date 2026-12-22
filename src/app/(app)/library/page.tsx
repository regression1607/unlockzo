import { PageSkeleton } from "@/components/app/app-header";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "@/components/ticket";
import { Arrow, btn, cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/motion";
import { Pagination, pageHref } from "@/components/pagination";
import { PAGE_SIZE } from "@/lib/constants";
import { getLibraryPage, parsePage, toPublicPost } from "@/lib/data";
import { formatLabel, priceLabel, serial, shortDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Library" };

export default function LibraryPage(props: PageProps<"/library">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LibraryPageContent {...props} />
    </Suspense>
  );
}

async function LibraryPageContent(props: PageProps<"/library">) {
  const { u, page } = await props.searchParams;
  const user = await requireUser("/library");
  const library = await getLibraryPage(
    user,
    parsePage(page),
    PAGE_SIZE.library,
  );
  const items = library.items;

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">Library</div>
      <h1 className="font-serif-tight mt-4 text-[clamp(44px,6vw,84px)]">
        Things you&apos;ve <span className="italic">unlocked.</span>
      </h1>
      <p className="mt-4 max-w-[52ch] text-[16px] text-ink/65">
        Everything you&apos;ve unlocked with this account — including anything
        you bought as a guest with {user.email}.
      </p>

      {items.length === 0 ? (
        <div className="mt-16 rounded-[22px] border border-dashed border-ink/20 px-6 py-20 text-center">
          <p className="font-serif text-[30px]">Nothing yet.</p>
          <p className="mt-2 text-[15px] text-mute">
            When you unlock a drop, it lands here.
          </p>
        </div>
      ) : (
        <ul className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
          {items.map(({ order, post, creator }, i) => {
            const p = toPublicPost(post);
            const isNew = u === p.id;
            return (
              <Reveal
                key={order._id!.toHexString()}
                delay={Math.min(i, 6) * 0.05}
              >
                <li
                  className={cn(
                    "rounded-[24px] p-4 transition-colors",
                    isNew && "bg-moss/10 ring-1 ring-moss/30",
                  )}
                >
                  {isNew && (
                    <div className="label mb-3 text-moss">Just unlocked</div>
                  )}
                  <Ticket
                    title={p.title}
                    category={p.category}
                    price={priceLabel(order.amountPaise)}
                    tone={p.tone}
                    handle={creator.handle}
                    serial={serial(p.serial)}
                    format={formatLabel(p.format)}
                  />
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 px-1">
                    <div className="text-[13px] text-mute">
                      by{" "}
                      <Link
                        href={`/${creator.handle}`}
                        className="text-ink underline-offset-4 hover:underline"
                      >
                        {creator.name}
                      </Link>{" "}
                      · {order.paidAt ? shortDate(order.paidAt) : ""}
                    </div>
                    <a
                      href={`/api/access/${p.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={btn("primary", "md")}
                    >
                      {p.format.kind === "link" ? (
                        <>
                          Open on {p.format.host}{" "}
                          <Icon.arrowUpRight className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          Download <Arrow />
                        </>
                      )}
                    </a>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ul>
      )}
      <Pagination
        page={library.page}
        totalPages={library.totalPages}
        total={library.total}
        pageSize={library.pageSize}
        href={pageHref("/library")}
      />
    </div>
  );
}
