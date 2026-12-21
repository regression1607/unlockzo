import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { btn } from "@/components/ui/button";

export function PublicHeader() {
  return (
    <header className="mx-auto flex h-20 max-w-[1240px] items-center justify-between px-6">
      <Logo />
      <Link href="/" className={btn("outline", "sm")}>
        Sell your own work
      </Link>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="mx-auto mt-32 flex max-w-[1240px] flex-col justify-between gap-3 border-t border-ink/10 px-6 py-8 text-[12px] text-mute sm:flex-row">
      <span>
        Sold through{" "}
        <Link href="/" className="text-ink underline-offset-4 hover:underline">
          Unlockzo
        </Link>{" "}
        — payments by Razorpay.
      </span>
      <span className="flex gap-5">
        <Link href="/legal/terms" className="hover:text-ink">
          Terms
        </Link>
        <Link href="/legal/refunds" className="hover:text-ink">
          Refunds
        </Link>
        <Link href="/legal/contact" className="hover:text-ink">
          Report a drop
        </Link>
      </span>
    </footer>
  );
}

export function PublicSkeleton() {
  return (
    <>
      <PublicHeader />
      <div className="mx-auto grid max-w-[1240px] animate-pulse gap-14 px-6 pt-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="aspect-[2/1] rounded-[14px] bg-ink/10" />
          <div className="h-14 w-3/4 rounded-lg bg-ink/[0.07]" />
          <div className="h-24 rounded-lg bg-ink/[0.05]" />
        </div>
        <div className="h-[420px] rounded-[26px] bg-ink/[0.06]" />
      </div>
    </>
  );
}
