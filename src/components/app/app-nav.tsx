"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { Logo } from "@/components/site/logo";
import { btn, cn } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export type AppNavUser = {
  name: string;
  image: string | null;
  handle: string | null;
} | null;

export function AppNav({ user }: { user: AppNavUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Bumped on every blocked click so the alert re-appears (and restarts its timer) each time.
  const [cardAlert, setCardAlert] = useState(0);
  const needsCard = Boolean(user && !user.handle);

  useEffect(() => {
    if (!cardAlert) return;
    const t = setTimeout(() => setCardAlert(0), 4000);
    return () => clearTimeout(t);
  }, [cardAlert]);

  // Every /dashboard page needs a card; without one the server bounces back to onboarding
  // silently, which feels like the click did nothing. Explain instead.
  const guardCardLinks = (e: MouseEvent<HTMLElement>) => {
    if (!needsCard) return;
    const href = (e.target as HTMLElement)
      .closest("a")
      ?.getAttribute("href");
    if (!href?.startsWith("/dashboard")) return;
    e.preventDefault();
    setOpen(false);
    setCardAlert((n) => n + 1);
    if (pathname !== "/onboarding") {
      router.push(`/onboarding?next=${encodeURIComponent(href)}`);
    }
  };

  const links = [
    {
      href: "/dashboard",
      label: "Drops",
      match: (p: string) =>
        p === "/dashboard" ||
        p.startsWith("/dashboard/posts") ||
        p === "/dashboard/new",
    },
    {
      href: "/dashboard/payments",
      label: "Payments",
      match: (p: string) => p.startsWith("/dashboard/payments"),
    },
    {
      href: "/dashboard/plan",
      label: "Plan",
      match: (p: string) => p.startsWith("/dashboard/plan"),
    },
    {
      href: "/library",
      label: "Library",
      match: (p: string) => p.startsWith("/library"),
    },
    {
      href: "/dashboard/profile",
      label: "Profile",
      match: (p: string) => p.startsWith("/dashboard/profile"),
    },
  ];

  const signOut = async () => {
    await authClient.signOut();
    router.replace("/");
    router.refresh();
  };

  return (
    <header
      onClickCapture={guardCardLinks}
      className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-xl"
    >
      <AnimatePresence>
        {cardAlert > 0 && needsCard && (
          <motion.div
            key={cardAlert}
            role="alert"
            initial={{ opacity: 0, y: -10, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: ["-50%", "-48%", "-52%", "-50%"] }}
            exit={{ opacity: 0, y: -10, x: "-50%" }}
            transition={{ duration: 0.35 }}
            className="absolute left-1/2 top-[calc(100%+12px)] flex w-[min(92vw,440px)] items-start gap-3 rounded-2xl bg-ink px-4 py-3.5 text-paper shadow-[0_20px_40px_-18px_rgba(22,21,18,.6)]"
          >
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ember text-[13px] font-semibold">
              !
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-medium">
                Create your card first
              </div>
              <p className="mt-0.5 text-[13px] leading-snug text-paper/70">
                Drops, payments and plans unlock once your public card is
                ready. Fill in the form below and hit “Create my card”.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCardAlert(0)}
              aria-label="Dismiss"
              className="-mr-1 rounded-full px-2 text-[18px] leading-none text-paper/50 hover:text-paper"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-10">
          <Logo href="/dashboard" />
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map((l) => {
              const active = l.match(pathname);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-[14px] transition-colors",
                    active ? "text-paper" : "text-ink/60 hover:text-ink",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="app-nav-pill"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="relative">{l.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user?.handle && (
            <Link
              href={`/${user.handle}`}
              className={btn("outline", "sm", "hidden md:inline-flex")}
            >
              View my card
            </Link>
          )}
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-ink text-[13px] text-paper ring-offset-2 ring-offset-paper transition hover:ring-2 hover:ring-ink/20"
                aria-label="Account menu"
                aria-expanded={open}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.name.slice(0, 1).toUpperCase()
                )}
              </button>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl bg-paper p-2 shadow-[0_0_0_1px_rgba(22,21,18,.08),0_20px_40px_-20px_rgba(22,21,18,.45)]"
                  onMouseLeave={() => setOpen(false)}
                >
                  <div className="px-3 py-2">
                    <div className="truncate text-[14px] font-medium">
                      {user.name}
                    </div>
                    {user.handle && (
                      <div className="font-mono text-[12px] text-mute">
                        @{user.handle}
                      </div>
                    )}
                  </div>
                  <div className="my-1 h-px bg-ink/10" />
                  {[
                    ...links,
                    ...(user.handle
                      ? [{ href: `/${user.handle}`, label: "View my card" }]
                      : []),
                  ].map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-xl px-3 py-2 text-[14px] hover:bg-ink/5 sm:hidden"
                    >
                      {l.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={signOut}
                    className="block w-full rounded-xl px-3 py-2 text-left text-[14px] hover:bg-ink/5"
                  >
                    Sign out
                  </button>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
