import type { Metadata } from "next";
import { FindPurchases } from "@/components/app/find-purchases";
import { PublicFooter, PublicHeader } from "@/components/site/public-header";

export const metadata: Metadata = {
  title: "Find my purchases",
  robots: { index: false },
};

export default function FindPurchasesPage() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-[640px] px-6 pt-16">
        <div className="label text-mute">Bought without an account?</div>
        <h1 className="font-serif-tight mt-5 text-[clamp(48px,7vw,88px)]">
          Find my <span className="italic text-ember">purchases.</span>
        </h1>
        <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink/70">
          Enter the email you used at checkout and we&apos;ll send you a fresh
          list of every drop you&apos;ve unlocked.
        </p>
        <FindPurchases />
      </main>
      <PublicFooter />
    </>
  );
}
