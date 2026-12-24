"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Arrow, btn, cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { loadCheckout } from "@/lib/checkout-client";
import {
  COUNTRIES,
  countryStore,
  currencyForCountry,
  flag,
} from "@/lib/country";
import type { BillingCurrency, BillingInterval, PlanId } from "@/lib/mongo";
import {
  bytes,
  FEATURES,
  limitLabel,
  money,
  PLAN_ORDER,
  PLANS,
  type PlanDef,
} from "@/lib/plans";

type Current = {
  plan: PlanId;
  interval: BillingInterval | null;
  currency: BillingCurrency | null;
  cancelAtPeriodEnd: boolean;
};

/**
 * Country decides the billing currency: India → INR, everywhere else → USD. Detected from the
 * browser (INR during SSR), remembered once the visitor picks one.
 */
function useCountry() {
  const country = useSyncExternalStore(
    countryStore.subscribe,
    countryStore.get,
    () => "IN",
  );
  return [country, countryStore.set] as const;
}

function CountrySelect({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (code: string) => void;
  id: string;
}) {
  const currency = currencyForCountry(value);
  return (
    <label
      htmlFor={id}
      className="relative inline-flex h-10 items-center gap-2 rounded-full bg-ink/[0.06] pr-9 pl-4 text-[13px] transition-colors focus-within:ring-2 focus-within:ring-ink/20 hover:bg-ink/[0.09]"
    >
      <span aria-hidden className="text-[15px] leading-none">
        {flag(value)}
      </span>
      <span className="sr-only">Country or region</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name} —{" "}
            {currencyForCountry(c.code) === "INR" ? "₹ INR" : "$ USD"}
          </option>
        ))}
      </select>
      <span className="text-ink">
        {COUNTRIES.find((c) => c.code === value)?.name ?? "Other country"}
      </span>
      <span className="text-mute">
        · {currency === "INR" ? "₹ INR" : "$ USD"}
      </span>
      <svg
        aria-hidden
        viewBox="0 0 12 12"
        className="pointer-events-none absolute right-4 h-3 w-3 text-ink/50"
      >
        <path
          d="M2.5 4.5 6 8l3.5-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </label>
  );
}

function Toggle<T extends string>({
  value,
  options,
  onChange,
  id,
}: {
  value: T;
  options: { value: T; label: React.ReactNode }[];
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div className="relative inline-flex rounded-full bg-ink/[0.06] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "relative z-10 rounded-full px-4 py-1.5 text-[13px] transition-colors",
            value === o.value ? "text-paper" : "text-ink/60 hover:text-ink",
          )}
        >
          {value === o.value && (
            <motion.span
              layoutId={id}
              className="absolute inset-0 -z-10 rounded-full bg-ink"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PlansGrid({
  mode,
  current,
  initialCurrency,
  billingEnabled = true,
}: {
  mode: "public" | "dashboard";
  current?: Current;
  initialCurrency?: BillingCurrency;
  billingEnabled?: boolean;
}) {
  const [country, setCountry] = useCountry();
  // A currency passed in (e.g. returning to checkout) wins until the visitor picks a country.
  const [override, setOverride] = useState<BillingCurrency | undefined>(
    initialCurrency ?? current?.currency ?? undefined,
  );
  const currency = override ?? currencyForCountry(country);
  const [interval, setInterval] = useState<BillingInterval>(
    current?.interval ?? "month",
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Toggle
          id={`${mode}-interval`}
          value={interval}
          onChange={setInterval}
          options={[
            { value: "month", label: "Monthly" },
            {
              value: "year",
              label: (
                <>
                  Yearly <span className="opacity-60">· 2 months free</span>
                </>
              ),
            },
          ]}
        />
        <CountrySelect
          id={`${mode}-country`}
          value={
            override
              ? override === "INR"
                ? "IN"
                : country === "IN"
                  ? "ZZ"
                  : country
              : country
          }
          onChange={(code) => {
            setOverride(undefined);
            setCountry(code);
          }}
        />
      </div>
      {currency === "USD" && (
        <p className="mt-3 text-[13px] text-mute">
          Outside India, plans are billed in US dollars — your bank converts to
          your local currency.
        </p>
      )}

      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {PLAN_ORDER.map((id) => (
          <PlanCard
            key={id}
            plan={PLANS[id]}
            currency={currency}
            interval={interval}
            mode={mode}
            current={current}
            billingEnabled={billingEnabled}
          />
        ))}
        <CustomCard mode={mode} />
      </div>
      <p className="mt-6 text-[13px] text-mute">
        0% commission on every plan — buyers pay you directly through your own
        Razorpay account. Prices exclude applicable taxes. Items marked{" "}
        <SoonTag /> are on the way and included at no extra cost when they ship.
      </p>
    </div>
  );
}

function SoonTag() {
  return (
    <span className="label rounded-full bg-ink/[0.07] px-1.5 py-0.5 text-[9px] text-mute">
      soon
    </span>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-current/10 py-2 text-[13px]">
      <span className="opacity-65">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function PlanCard({
  plan,
  currency,
  interval,
  mode,
  current,
  billingEnabled,
}: {
  plan: PlanDef;
  currency: BillingCurrency;
  interval: BillingInterval;
  mode: "public" | "dashboard";
  current?: Current;
  billingEnabled: boolean;
}) {
  const price = plan.price[currency][interval];
  const isCurrent =
    current?.plan === plan.id &&
    (plan.id === "free" ||
      (current.interval === interval && current.currency === currency));
  const dark = plan.highlight;

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-[22px] p-6",
        dark
          ? "bg-ink text-paper shadow-[0_40px_80px_-40px_rgba(22,21,18,.6)]"
          : "bg-paper-2/70 ring-1 ring-ink/[0.07]",
      )}
    >
      {dark && (
        <span className="label absolute -top-2.5 left-6 rounded-full bg-ember px-2.5 py-1 text-[10px] text-ink">
          Most popular
        </span>
      )}
      <div className="label opacity-60">{plan.name}</div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="font-serif-tight text-[44px]">
          {price === 0 ? money(0, currency) : money(price, currency)}
        </span>
        <span className="text-[13px] opacity-60">
          /{interval === "month" ? "mo" : "yr"}
        </span>
      </div>
      <p className="mt-1 min-h-[2.5em] text-[13px] opacity-70">
        {plan.tagline}
      </p>

      <div className="mt-5">
        <Row label="Paid drops" value={limitLabel(plan.paidDrops)} />
        <Row
          label="Downloads / month"
          value={plan.downloads.toLocaleString("en-IN")}
        />
        <Row
          label="Max file size"
          value={plan.maxFileBytes ? bytes(plan.maxFileBytes) : "Links only"}
        />
        <Row
          label="Storage"
          value={plan.storageBytes ? bytes(plan.storageBytes) : "—"}
        />
        <Row label="Free drops" value="Unlimited" />
        <Row label="Team" value={plan.team} />
        <Row label="Support" value={plan.support} />
      </div>

      <ul className="mt-4 space-y-1.5 text-[13px]">
        {FEATURES.map((f) => {
          const on = plan.features[f.key];
          return (
            <li
              key={f.key}
              className={cn("flex items-center gap-2", !on && "opacity-35")}
            >
              {on ? (
                <Icon.check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <span className="w-3.5 shrink-0 text-center">–</span>
              )}
              <span>{f.label}</span>
              {on && f.soon && <SoonTag />}
            </li>
          );
        })}
      </ul>

      <div className="mt-auto pt-6">
        <PlanCta
          plan={plan}
          currency={currency}
          interval={interval}
          mode={mode}
          current={current}
          isCurrent={isCurrent}
          dark={dark}
          billingEnabled={billingEnabled}
        />
      </div>
    </div>
  );
}

function PlanCta({
  plan,
  currency,
  interval,
  mode,
  current,
  isCurrent,
  dark,
  billingEnabled,
}: {
  plan: PlanDef;
  currency: BillingCurrency;
  interval: BillingInterval;
  mode: "public" | "dashboard";
  current?: Current;
  isCurrent: boolean;
  dark?: boolean;
  billingEnabled: boolean;
}) {
  const style = btn(dark ? "ember" : "primary", "md", "w-full");
  if (mode === "public") {
    const href =
      plan.id === "free"
        ? "/login?next=/dashboard"
        : `/login?next=${encodeURIComponent(`/dashboard/plan?choose=${plan.id}&interval=${interval}&currency=${currency}`)}`;
    return (
      <Link href={href} className={style}>
        {plan.id === "free" ? "Start free" : `Choose ${plan.name}`} <Arrow />
      </Link>
    );
  }
  if (isCurrent) {
    return (
      <span
        className={btn(
          "outline",
          "md",
          cn(
            "w-full pointer-events-none",
            dark && "border-paper/30 text-paper",
          ),
        )}
      >
        <Icon.check className="h-4 w-4" />{" "}
        {current?.cancelAtPeriodEnd ? "Ends this period" : "Current plan"}
      </span>
    );
  }
  if (plan.id === "free") {
    return (
      <span className="block text-center text-[12px] opacity-60">
        Cancel your paid plan to return to Free
      </span>
    );
  }
  return (
    <SubscribeButton
      plan={plan}
      currency={currency}
      interval={interval}
      className={style}
      disabled={!billingEnabled}
    />
  );
}

export function SubscribeButton({
  plan,
  currency,
  interval,
  className,
  disabled,
}: {
  plan: PlanDef;
  currency: BillingCurrency;
  interval: BillingInterval;
  className: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const start = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/billing/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan.id, interval, currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't start checkout");
      if (!(await loadCheckout()) || !window.Razorpay)
        throw new Error("Couldn't load the payment window");
      const rzp = new window.Razorpay({
        key: data.keyId,
        subscription_id: data.subscriptionId,
        name: "Unlockzo",
        description: `${plan.name} plan · ${interval === "month" ? "monthly" : "yearly"}`,
        prefill: data.prefill,
        theme: { color: "#161512" },
        handler: async (response: Record<string, string>) => {
          const verify = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          setBusy(false);
          if (verify.ok) {
            setDone(true);
            router.replace("/dashboard/plan?upgraded=1");
            router.refresh();
          } else
            setError("Payment received — your plan will update in a minute.");
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={start}
        disabled={busy || done || disabled}
        className={className}
      >
        {done ? "Done" : busy ? "Opening…" : `Switch to ${plan.name}`}{" "}
        {!busy && !done && <Arrow />}
      </button>
      {error && (
        <p className="mt-2 text-center text-[12px] text-ember-deep">{error}</p>
      )}
    </div>
  );
}

function CustomCard({ mode }: { mode: "public" | "dashboard" }) {
  return (
    <div className="flex flex-col rounded-[22px] border border-dashed border-ink/25 p-6">
      <div className="label text-mute">Custom</div>
      <div className="font-serif-tight mt-4 text-[44px]">Let&apos;s talk</div>
      <p className="mt-1 min-h-[2.5em] text-[13px] text-ink/70">
        For academies, agencies and big channels.
      </p>
      <ul className="mt-5 space-y-2 text-[13px] text-ink/75">
        {[
          "Downloads & storage to fit you",
          "Larger files",
          "More team seats",
          "White-label & API",
          "Dedicated contact",
        ].map((t) => (
          <li key={t} className="flex items-center gap-2">
            <Icon.check className="h-3.5 w-3.5 shrink-0" /> {t}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <Link
          href={mode === "public" ? "#custom" : "/pricing#custom"}
          className={btn("outline", "md", "w-full")}
        >
          Contact us <Arrow />
        </Link>
      </div>
    </div>
  );
}
