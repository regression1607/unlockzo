import Link from "next/link";
import { Mark } from "@/components/site/logo";
import { SUPPORT_EMAIL } from "@/lib/contact";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/#how", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
      { href: "/login?next=/dashboard/new", label: "Start selling" },
      { href: "/blog", label: "Blog" },
      { href: "/alternatives", label: "Compare platforms" },
    ],
  },
  {
    title: "Guides",
    links: [
      {
        href: "/blog/how-to-make-money-as-an-influencer-in-india",
        label: "Earn as an influencer",
      },
      {
        href: "/blog/sell-digital-products-online-india",
        label: "Sell digital products",
      },
      { href: "/blog/sell-notes-online-india", label: "Sell notes online" },
      { href: "/blog/sell-chatgpt-prompts", label: "Sell AI prompts" },
      { href: "/alternatives/gumroad", label: "Gumroad alternative" },
      { href: "/alternatives/topmate", label: "Topmate alternative" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/legal/contact", label: "Contact & grievances" },
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/refunds", label: "Refunds" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-6 pt-20 pb-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Mark className="h-9 text-paper" />
          <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-paper/60">
            A small, honest way to get paid for the notes, files and know-how
            you already share.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="underline-draw mt-6 inline-block font-mono text-[14px] text-paper/80 hover:text-paper"
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <div className="label text-paper/40">{col.title}</div>
            <ul className="mt-5 space-y-3 text-[15px]">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="underline-draw text-paper/80 hover:text-paper"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col justify-between gap-2 border-t border-paper/10 py-6 text-[12px] text-paper/40 sm:flex-row">
          <span>© {2026} Unlockzo. Made in India.</span>
          <span className="font-mono">unlockzo.in</span>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none select-none text-center font-serif text-[27vw] leading-[0.72] tracking-[-0.05em] text-paper/[0.06]"
      >
        unlock<i>zo</i>
      </div>
    </footer>
  );
}
