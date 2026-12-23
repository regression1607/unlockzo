import Link from "next/link";
import { btn, cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import type { Entitlement, Usage } from "@/lib/billing";
import { shortDate } from "@/lib/format";
import { bytes, FEATURES, limitLabel } from "@/lib/plans";

function Meter({
  label,
  used,
  limit,
  display,
  note,
}: {
  label: string;
  used: number;
  limit: number | null;
  display: string;
  note?: string;
}) {
  const pct =
    limit === null || limit === 0 ? 0 : Math.min(100, (used / limit) * 100);
  const tone =
    limit === null
      ? "bg-ink"
      : pct >= 100
        ? "bg-ember-deep"
        : pct >= 80
          ? "bg-butter"
          : "bg-ink";
  return (
    <div className="grid items-center gap-x-6 gap-y-2 border-b border-ink/10 py-4 sm:grid-cols-[200px_1fr_auto]">
      <span className="text-[14px]">{label}</span>
      <div className="h-2 overflow-hidden rounded-full bg-ink/[0.08]">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-700",
            tone,
          )}
          style={{
            width: `${limit === null ? 0 : Math.max(pct, used > 0 ? 2 : 0)}%`,
          }}
        />
      </div>
      <span className="font-mono text-[13px]">
        {display}
        {note && <span className="ml-2 text-mute">{note}</span>}
      </span>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-b border-ink/10 py-4 sm:grid-cols-[200px_1fr]">
      <span className="text-[14px]">{label}</span>
      <span className="text-[14px] text-ink/75">{value}</span>
    </div>
  );
}

/** Every limit of the creator's plan, with how much is used. */
export function UsageMeters({
  ent,
  usage,
  gateway,
}: {
  ent: Entitlement;
  usage: Usage;
  gateway: { connected: boolean; mode?: "test" | "live" };
}) {
  const { plan } = ent;
  return (
    <div>
      <Meter
        label="Downloads this period"
        used={usage.downloads}
        limit={plan.downloads}
        display={`${usage.downloads.toLocaleString("en-IN")} / ${plan.downloads.toLocaleString("en-IN")}`}
        note={`resets ${shortDate(ent.periodEnd)}`}
      />
      <Meter
        label="Live paid drops"
        used={usage.paidDrops}
        limit={plan.paidDrops}
        display={`${usage.paidDrops} / ${limitLabel(plan.paidDrops)}`}
      />
      <Meter
        label="Storage"
        used={usage.storageBytes}
        limit={plan.storageBytes || 1}
        display={
          plan.storageBytes
            ? `${bytes(usage.storageBytes)} / ${bytes(plan.storageBytes)}`
            : "Links only"
        }
      />
      <Fact
        label="Max file size"
        value={
          plan.maxFileBytes
            ? `${bytes(plan.maxFileBytes)} per file`
            : "Uploads start on Basic — share links for now"
        }
      />
      <Fact label="Free drops" value={`Unlimited (${usage.freeDrops} live)`} />
      <Fact
        label="Payment gateways"
        value={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1">
              Razorpay{" "}
              {gateway.connected ? (
                <>
                  <Icon.check className="h-3.5 w-3.5 text-moss" /> connected
                  {gateway.mode === "test" && " (test mode)"}
                </>
              ) : (
                <Link
                  href="/dashboard/payments"
                  className="underline underline-offset-4"
                >
                  connect
                </Link>
              )}
            </span>
            <span className="text-mute">PayU (soon)</span>
            <span className="text-mute">Cashfree (soon)</span>
          </span>
        }
      />
      <Fact label="Team members" value={`1 / ${plan.team}`} />
      <Fact label="Analytics" value={plan.analytics} />
      <Fact label="Support" value={plan.support} />
      <Fact
        label="Features"
        value={
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            {FEATURES.map((f) => (
              <span
                key={f.key}
                className={cn(
                  "inline-flex items-center gap-1",
                  !plan.features[f.key] &&
                    "text-mute line-through decoration-ink/20",
                )}
              >
                {plan.features[f.key] ? (
                  <Icon.check className="h-3.5 w-3.5" />
                ) : null}
                {f.label}
                {plan.features[f.key] && f.soon && (
                  <span className="text-[11px] text-mute">(soon)</span>
                )}
              </span>
            ))}
          </span>
        }
      />
    </div>
  );
}

/** One-line usage strip for the main dashboard. */
export function UsageStrip({ ent, usage }: { ent: Entitlement; usage: Usage }) {
  const pct = Math.min(100, (usage.downloads / ent.plan.downloads) * 100);
  return (
    <Link
      href="/dashboard/plan"
      className="group mt-8 grid items-center gap-4 rounded-2xl border border-ink/15 px-5 py-4 transition-colors hover:border-ink sm:grid-cols-[auto_1fr_auto]"
    >
      <span className="text-[14px]">
        <b className="font-medium">{ent.plan.name} plan</b>
        <span className="text-mute"> · downloads this period</span>
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-ink/[0.08]">
        <span
          className={cn(
            "block h-full rounded-full",
            pct >= 100 ? "bg-ember-deep" : pct >= 80 ? "bg-butter" : "bg-ink",
          )}
          style={{ width: `${Math.max(pct, usage.downloads ? 2 : 0)}%` }}
        />
      </span>
      <span className="flex items-center gap-3 font-mono text-[13px]">
        {usage.downloads.toLocaleString("en-IN")} /{" "}
        {ent.plan.downloads.toLocaleString("en-IN")}
        <span className={btn("outline", "sm")}>Usage</span>
      </span>
    </Link>
  );
}
