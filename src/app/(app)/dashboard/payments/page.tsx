import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/app-header";
import {
  ConnectRazorpay,
  ConnectedActions,
} from "@/components/app/connect-razorpay";
import { CopyLink } from "@/components/app/copy-link";
import { cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { decrypt } from "@/lib/crypto";
import { env, features } from "@/lib/env";
import { shortDate } from "@/lib/format";
import { getConnection } from "@/lib/gateway";
import { requireProfile } from "@/lib/session";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PaymentsContent />
    </Suspense>
  );
}

const SOON = [
  { name: "PayU", body: "Use your existing PayU merchant account." },
  { name: "Cashfree", body: "Lower fees on UPI for many creators." },
];

async function PaymentsContent() {
  const { profile } = await requireProfile("/dashboard/payments");
  const conn = await getConnection(profile.userId);
  const site = env.SITE_URL.replace(/\/$/, "");

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">Payments</div>
      <h1 className="font-serif-tight mt-4 text-[clamp(44px,6vw,84px)]">
        Get paid <span className="italic text-ember">directly.</span>
      </h1>
      <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-ink/65">
        Connect your own payment account. Buyers pay you, the money settles to
        your bank on your gateway&apos;s normal schedule, and Unlockzo takes{" "}
        <b className="font-medium text-ink">0% commission</b>. You&apos;re the
        seller — refunds and payment questions are handled in your
        gateway&apos;s dashboard.
      </p>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <section
          className={cn(
            "rounded-[22px] p-7 lg:col-span-2",
            conn
              ? "bg-paper-2/70 ring-1 ring-ink/[0.07]"
              : "ring-1 ring-ink/15",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#0c2451] font-mono text-[12px] font-medium text-white">
                Rzp
              </span>
              <div>
                <div className="text-[17px] font-medium">Razorpay</div>
                <div className="text-[13px] text-mute">
                  UPI · cards · netbanking · wallets
                </div>
              </div>
            </div>
            {conn && (
              <span
                className={cn(
                  "label rounded-full px-3 py-1.5",
                  conn.status === "active"
                    ? "bg-moss text-paper"
                    : "bg-ember text-ink",
                )}
              >
                {conn.status === "active"
                  ? conn.mode === "live"
                    ? "Connected · live"
                    : "Connected · test mode"
                  : "Needs attention"}
              </span>
            )}
          </div>

          {!features.connect && (
            <p className="mt-6 rounded-2xl border border-dashed border-ink/25 px-5 py-4 text-[14px] text-ink/70">
              Connecting gateways isn&apos;t switched on for this site yet.
            </p>
          )}

          {conn ? (
            <div className="mt-8 space-y-6">
              <dl className="grid gap-4 text-[14px] sm:grid-cols-2">
                <div>
                  <dt className="label text-mute">Key ID</dt>
                  <dd className="mt-1 font-mono">{conn.keyId}</dd>
                </div>
                <div>
                  <dt className="label text-mute">Connected</dt>
                  <dd className="mt-1">{shortDate(conn.createdAt)}</dd>
                </div>
              </dl>
              {conn.mode === "test" && (
                <p className="rounded-2xl bg-butter/40 px-5 py-4 text-[14px]">
                  These are <b className="font-medium">test</b> keys — buyers
                  can&apos;t actually pay. Replace them with your live keys once
                  Razorpay activates your account.
                </p>
              )}
              {conn.lastError && (
                <p className="rounded-2xl bg-ember/10 px-5 py-4 text-[14px] text-ember-deep">
                  Razorpay said: {conn.lastError}
                </p>
              )}

              <details className="group rounded-2xl border border-ink/10 p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  Optional: add a webhook (recommended)
                  <span className="text-mute transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="mt-5 space-y-4 text-[14px] text-ink/75">
                  <p>
                    If a buyer closes the tab right after paying, this lets us
                    unlock their drop anyway. In Razorpay go to{" "}
                    <b className="font-medium text-ink">
                      Account & Settings → Webhooks → Add new webhook
                    </b>{" "}
                    and paste:
                  </p>
                  <div>
                    <div className="label mb-2 text-mute">Webhook URL</div>
                    <CopyLink
                      big
                      url={`${site}/api/webhooks/creator/${conn._id!.toHexString()}`}
                    />
                  </div>
                  <div>
                    <div className="label mb-2 text-mute">Secret</div>
                    <CopyLink big url={decrypt(conn.webhookSecretEnc)} />
                  </div>
                  <p>
                    Events: tick{" "}
                    <span className="font-mono text-[13px]">
                      payment.captured
                    </span>{" "}
                    and{" "}
                    <span className="font-mono text-[13px]">order.paid</span>.
                  </p>
                </div>
              </details>

              <details className="group rounded-2xl border border-ink/10 p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  Replace keys (e.g. switch to live)
                  <span className="text-mute transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="mt-6">
                  <ConnectRazorpay submitLabel="Save new keys" />
                </div>
              </details>
              <ConnectedActions />
            </div>
          ) : (
            features.connect && (
              <div className="mt-8">
                <ol className="mb-8 space-y-2 text-[14px] text-ink/75">
                  <li>
                    1. Sign up or log in at{" "}
                    <span className="font-medium text-ink">
                      dashboard.razorpay.com
                    </span>{" "}
                    and complete KYC.
                  </li>
                  <li>
                    2. Go to{" "}
                    <span className="font-medium text-ink">
                      Account & Settings → API Keys → Generate key
                    </span>
                    .
                  </li>
                  <li>
                    3. Paste both keys below. We check them with Razorpay and
                    store the secret encrypted.
                  </li>
                </ol>
                <ConnectRazorpay submitLabel="Connect Razorpay" />
              </div>
            )
          )}
        </section>

        <div className="space-y-6">
          {SOON.map((g) => (
            <section
              key={g.name}
              className="rounded-[22px] border border-dashed border-ink/20 p-7 opacity-80"
            >
              <div className="flex items-center justify-between">
                <div className="text-[17px] font-medium">{g.name}</div>
                <span className="label rounded-full bg-ink/[0.07] px-3 py-1.5 text-mute">
                  Coming soon
                </span>
              </div>
              <p className="mt-3 text-[14px] text-ink/65">{g.body}</p>
            </section>
          ))}
          <p className="flex gap-2 px-1 text-[13px] leading-relaxed text-mute">
            <Icon.lock className="mt-0.5 h-4 w-4 shrink-0" /> Your Key Secret is
            encrypted and never shown in the browser again. You can rotate it in
            Razorpay any time and paste the new one here.
          </p>
        </div>
      </div>
    </div>
  );
}
