"use client";

import { motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/site/logo";
import { Arrow, btn, cn } from "@/components/ui/button";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/#where", label: "Where it lives" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function NavBar({ signedIn }: { signedIn: boolean | null }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 24);
    setHidden(y > 240 && y > prev);
  });

  return (
    <motion.header
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <nav
        className={cn(
          "mx-auto flex h-14 max-w-[1240px] items-center justify-between rounded-full pl-5 pr-2 transition-[background-color,box-shadow,backdrop-filter] duration-500",
          solid
            ? "bg-paper/80 shadow-[0_0_0_1px_rgba(22,21,18,.08),0_10px_30px_-18px_rgba(22,21,18,.35)] backdrop-blur-xl"
            : "bg-transparent",
        )}
      >
        <Logo />
        <ul className="hidden items-center gap-8 text-[14px] text-ink/70 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="underline-draw pb-0.5 transition-colors hover:text-ink"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          {signedIn ? (
            <Link href="/dashboard" className={btn("primary", "sm")}>
              Dashboard <Arrow />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={btn("ghost", "sm", "hidden sm:inline-flex")}
              >
                Sign in
              </Link>
              <Link
                href="/login?next=/dashboard/new"
                className={btn("primary", "sm")}
              >
                Start selling <Arrow />
              </Link>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
