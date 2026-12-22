import Link from "next/link";
import { cn } from "@/components/ui/button";

/** Page numbers to show: first, last, and a window around the current page, with gaps. */
function pageList(page: number, total: number): (number | "gap")[] {
  const keep = new Set(
    [1, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total),
  );
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1]! > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  href,
  noun = "drops",
}: {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  /** Builds the URL for a page; page 1 should be the clean URL. */
  href: (page: number) => string;
  noun?: string;
}) {
  if (totalPages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const arrow =
    "inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 px-4 text-[14px] transition-colors";

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-ink/10 pt-8 sm:flex-row"
    >
      <p className="font-mono text-[12px] text-mute">
        {from}–{to} of {total} {noun}
      </p>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            rel="prev"
            className={cn(
              arrow,
              "hover:border-ink hover:bg-ink hover:text-paper",
            )}
          >
            ← Newer
          </Link>
        ) : (
          <span
            className={cn(arrow, "pointer-events-none opacity-35")}
            aria-hidden
          >
            ← Newer
          </span>
        )}
        <ol className="hidden items-center gap-1 sm:flex">
          {pageList(page, totalPages).map((n, i) =>
            n === "gap" ? (
              <li key={`gap-${i}`} className="px-1 text-mute">
                …
              </li>
            ) : (
              <li key={n}>
                <Link
                  href={href(n)}
                  aria-current={n === page ? "page" : undefined}
                  className={cn(
                    "grid h-10 min-w-10 place-items-center rounded-full px-3 font-mono text-[13px] transition-colors",
                    n === page ? "bg-ink text-paper" : "hover:bg-ink/5",
                  )}
                >
                  {n}
                </Link>
              </li>
            ),
          )}
        </ol>
        {page < totalPages ? (
          <Link
            href={href(page + 1)}
            rel="next"
            className={cn(
              arrow,
              "hover:border-ink hover:bg-ink hover:text-paper",
            )}
          >
            Older →
          </Link>
        ) : (
          <span
            className={cn(arrow, "pointer-events-none opacity-35")}
            aria-hidden
          >
            Older →
          </span>
        )}
      </div>
    </nav>
  );
}

/** `/path` for page 1, `/path?page=n` otherwise. */
export const pageHref = (path: string) => (n: number) =>
  n <= 1 ? path : `${path}?page=${n}`;
