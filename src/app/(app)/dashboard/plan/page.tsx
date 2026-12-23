import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import { CancelPlan } from "@/components/app/cancel-plan";
import { UsageMeters } from "@/components/app/usage-meters";
import { PlansGrid, SubscribeButton } from "@/components/plans-grid";
import { btn } from "@/components/ui/button";
import { entitlement, usageFor } from "@/lib/billing";
import { features } from "@/lib/env";
import { shortDate } from "@/lib/format";
import { getConnection } from "@/lib/gateway";
import { isPaidPlan, money, PLANS } from "@/lib/plans";
import { requireProfile } from "@/lib/session";

export const metadata: Metadata = { title: "Plan & usage" };

export default function PlanPage(props: PageProps<"/dashboard/plan">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlanContent {...props} />
    </Suspense>
  );
}

async function PlanContent(props: PageProps<"/dashboard/plan">) {
  const sp = await props.searchParams;
  const { profile } = await requireProfile("/dashboard/plan");
  const ent = entitlement(profile);
  const [usage, conn] = await Promise.all([
    usageFor(profile.userId, ent),
    getConnection(profile.userId),
  ]);
  const b = ent.billing;
  const paid = ent.plan.id !== "free";

  const choose =
    typeof sp.choose === "string" && isPaidPlan(sp.choose)
      ? PLANS[sp.choose]
      : null;
  const chosenInterval = sp.interval === "year" ? "year" : "month";
  const chosenCurrency = sp.currency === "USD" ? "USD" : "INR";

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">Plan & usage</div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <h1 className="font-serif-tight text-[clamp(44px,6vw,84px)]">
          {ent.plan.name} <span className="italic text-ember">plan.</span>
        </h1>
        {paid && b && (
          <div className="text-right text-[14px] text-ink/70">
            <div className="font-mono">
              {money(PLANS[b.plan].price[b.currency][b.interval], b.currency)} /{" "}
              {b.interval === "month" ? "month" : "year"}
            </div>
            <div>
              {b.cancelAtPeriodEnd ? "Ends" : "Renews"}{" "}
              {b.currentEnd ? shortDate(b.currentEnd) : "—"}
            </div>
          </div>
        )}
      </div>

      {sp.upgraded && (
        <p className="mt-8 rounded-2xl bg-moss px-5 py-4 text-[15px] text-paper">
          You&apos;re on {ent.plan.name} now. Thanks for supporting Unlockzo!
        </p>
      )}
      {ent.inGrace && (
        <p className="mt-8 rounded-2xl bg-ember/15 px-5 py-4 text-[14px] text-ember-deep">
          Your last renewal didn&apos;t go through. Razorpay will retry — update
          your payment method from the email Razorpay sent you, or paid checkout
          pauses in a few days.
        </p>
      )}
      {!features.billing && (
        <p className="mt-8 rounded-2xl border border-dashed border-ink/25 px-5 py-4 text-[14px] text-ink/70">
          Plan billing isn&apos;t switched on for this site yet.
        </p>
      )}

      {choose && features.billing && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-[22px] bg-ink p-6 text-paper sm:p-8">
          <div>
            <div className="label text-paper/50">You picked</div>
            <p className="mt-2 font-serif text-[30px] leading-tight">
              {choose.name} ·{" "}
              {money(
                choose.price[chosenCurrency][chosenInterval],
                chosenCurrency,
              )}
              /{chosenInterval === "month" ? "month" : "year"}
            </p>
          </div>
          <div className="w-full sm:w-64">
            <SubscribeButton
              plan={choose}
              currency={chosenCurrency}
              interval={chosenInterval}
              className={btn("ember", "lg", "w-full")}
            />
          </div>
        </div>
      )}

      <section className="mt-14">
        <h2 className="font-serif text-[32px] leading-none">Usage</h2>
        <div className="mt-6 border-t border-ink/10">
          <UsageMeters
            ent={ent}
            usage={usage}
            gateway={{ connected: conn?.status === "active", mode: conn?.mode }}
          />
        </div>
        <p className="mt-4 text-[13px] text-mute">
          A download is one buyer unlocking one drop (paid or free). Re-opening
          something you already unlocked doesn&apos;t count. When you hit a
          limit, new unlocks pause — buyers who already have access keep it.
        </p>
      </section>

      <section className="mt-20">
        <h2 className="font-serif text-[32px] leading-none">Change plan</h2>
        <p className="mt-3 max-w-[64ch] text-[14px] text-ink/65">
          Switching starts the new plan right away and stops the old one. If you
          move to a smaller plan and have more paid drops than it allows, your
          newest extras stay visible but pause selling until you hide some.
        </p>
        <div className="mt-8">
          <PlansGrid
            mode="dashboard"
            billingEnabled={features.billing}
            current={{
              plan: ent.plan.id,
              interval: b?.interval ?? null,
              currency: b?.currency ?? null,
              cancelAtPeriodEnd: b?.cancelAtPeriodEnd ?? false,
            }}
          />
        </div>
        {paid && b && !b.cancelAtPeriodEnd && (
          <div className="mt-10">
            <CancelPlan
              endsOn={
                b.currentEnd
                  ? shortDate(b.currentEnd)
                  : "the end of this period"
              }
            />
          </div>
        )}
      </section>
    </div>
  );
}
