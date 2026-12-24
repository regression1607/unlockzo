import type { Metadata } from "next";
import { CustomPlanForm } from "@/components/custom-plan-form";
import { SUPPORT_EMAIL } from "@/lib/contact";
import { PlansGrid } from "@/components/plans-grid";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Reveal, Words } from "@/components/ui/motion";
import { JsonLd } from "@/components/seo/json-ld";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  pageMetadata,
  softwareJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pricing — 0% Commission, Plans From ₹59/month",
  description:
    "Unlockzo pricing: start free, then ₹59, ₹199 or ₹599 a month. 0% commission on every sale — buyers pay by UPI straight into your own Razorpay account.",
  path: "/pricing",
  image: "/pricing/opengraph-image",
  socialTitle: "Start selling free — 0% commission on every sale",
  socialDescription:
    "Free to start, no card needed. Upgrade only once you're earning. Fans pay by UPI straight into your own Razorpay — we never take a cut.",
});

const QA = [
  [
    "Do you take a cut of my sales?",
    "No. Buyers pay straight into your own Razorpay account. You only pay Razorpay's usual gateway fee and your Unlockzo plan.",
  ],
  [
    "What counts as a download?",
    "One buyer unlocking one drop, paid or free. Re-opening something already unlocked doesn't count. The count resets every billing period (every calendar month on Free).",
  ],
  [
    "What happens at a limit?",
    "New unlocks pause with a “temporarily unavailable” note until you upgrade or the period resets. Buyers who already unlocked keep their access.",
  ],
  [
    "Can I switch or cancel?",
    "Any time from Plan & usage. A switch starts immediately; cancelling keeps your plan until the end of the period you paid for.",
  ],
];

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <JsonLd
        data={[
          softwareJsonLd(),
          faqJsonLd(QA.map(([q, a]) => ({ q: q!, a: a! }))),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Pricing", path: "/pricing" },
          ]),
        ]}
      />
      <main className="pt-32 sm:pt-40">
        <section className="mx-auto max-w-[1440px] px-6">
          <Reveal className="label text-mute">Pricing</Reveal>
          <h1 className="font-serif-tight mt-5 text-[clamp(52px,8vw,120px)]">
            <Words text="0% commission." />
            <br />
            <span className="italic text-ember">
              <Words text="Just a small plan." delay={0.15} />
            </span>
          </h1>
          <Reveal
            delay={0.25}
            className="mt-7 max-w-[56ch] text-[17px] leading-relaxed text-ink/70"
          >
            Buyers pay you directly through your own Razorpay — the money never
            touches us. Start free, upgrade when your drops start selling.
          </Reveal>
          <div className="mt-14">
            <PlansGrid mode="public" />
          </div>
        </section>

        <section className="mx-auto mt-28 grid max-w-[1240px] gap-14 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="label text-mute">Questions</div>
            <h2 className="font-serif-tight mt-5 text-[clamp(40px,5vw,64px)]">
              How billing <span className="italic text-mute">works.</span>
            </h2>
          </div>
          <dl className="border-t border-ink/10">
            {QA.map(([q, a]) => (
              <div key={q} className="border-b border-ink/10 py-6">
                <dt className="text-[18px] font-medium">{q}</dt>
                <dd className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink/65">
                  {a}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          id="custom"
          className="mx-auto mt-28 mb-28 grid max-w-[1240px] scroll-mt-28 gap-14 px-6 lg:grid-cols-[0.8fr_1.2fr]"
        >
          <div>
            <div className="label text-mute">Custom plan</div>
            <h2 className="font-serif-tight mt-5 text-[clamp(40px,5vw,64px)]">
              Need <span className="italic text-ember">more?</span>
            </h2>
            <p className="mt-5 max-w-[40ch] text-[16px] leading-relaxed text-ink/65">
              Academies, agencies and big channels get limits, seats and support
              shaped around them. Tell us what you need — we reply within 24
              hours.
            </p>
            <p className="mt-6 text-[14px] text-mute">
              Prefer email? Write to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="underline-draw text-ink"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>
          <CustomPlanForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
