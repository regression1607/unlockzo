import Link from "next/link";
import { PlansGrid } from "@/components/plans-grid";
import { Reveal } from "@/components/ui/motion";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 py-28 sm:py-40">
      <div className="mx-auto max-w-[1440px] px-6">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Reveal className="label text-mute">Pricing</Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-serif-tight mt-5 text-[clamp(44px,6vw,84px)]">
                0% commission.
                <br />
                <span className="italic text-mute">Plans from ₹59.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal
            delay={0.16}
            className="max-w-[40ch] text-[16px] leading-relaxed text-ink/65"
          >
            Buyers pay straight into your own Razorpay — we never touch your
            money. Start free; pay only when you need more drops, downloads or
            storage.{" "}
            <Link
              href="/pricing"
              className="text-ink underline underline-offset-4"
            >
              Full comparison
            </Link>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="mt-14">
          <PlansGrid mode="public" />
        </Reveal>
      </div>
    </section>
  );
}
