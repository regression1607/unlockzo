"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Arrow, btn, cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { loadCheckout } from "@/lib/checkout-client";

/** guest = not signed in (pays with just an email); buy = signed in. */
type Mode = "guest" | "owner" | "unlocked" | "buy";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export function BuyButton({
  postId,
  priceText,
  isFree,
  mode,
  loginHref,
  editHref,
  unavailable,
}: {
  postId: string;
  priceText: string;
  isFree: boolean;
  mode: Mode;
  loginHref: string;
  editHref: string;
  /** Set when this drop can't be bought right now (plan limit or no payment account). */
  unavailable?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const finish = (token?: string) => {
    setDone(true);
    // Guests land on their private access page; signed-in buyers in their library.
    const target =
      mode === "guest" && token ? `/a/${token}?new=1` : `/library?u=${postId}`;
    setTimeout(() => router.push(target), 600);
  };

  const buy = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          ...(mode === "guest" ? { email } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      if (data.status === "unlocked") return finish(data.token);
      if (data.status === "owner") return router.push(editHref);

      if (!(await loadCheckout()) || !window.Razorpay)
        throw new Error("Couldn't load the payment window");
      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: "INR",
        name: data.merchant,
        description: data.title,
        prefill: data.prefill,
        readonly: { email: true },
        theme: { color: "#161512" },
        handler: async (response: RazorpayResponse) => {
          const verify = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = await verify.json().catch(() => ({}));
          if (verify.ok) finish(result.token);
          else {
            setBusy(false);
            setError(
              "Payment received but not confirmed yet — your access link will arrive by email.",
            );
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", () =>
        setError("Payment failed. You haven't been charged."),
      );
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setBusy(false);
    }
  };

  if (mode === "owner") {
    return (
      <div className="space-y-3">
        <Link href={editHref} className={btn("primary", "lg", "w-full")}>
          Edit this drop <Arrow />
        </Link>
        <p className="text-center text-[13px] text-mute">
          You&apos;re viewing your own drop.
        </p>
      </div>
    );
  }

  if (mode === "unlocked") {
    return (
      <Link
        href={`/library?u=${postId}`}
        className={btn("primary", "lg", "w-full")}
      >
        <Icon.check className="h-4 w-4" /> Open in your library
      </Link>
    );
  }

  if (unavailable) {
    return (
      <div className="space-y-3">
        <span
          className={btn(
            "outline",
            "lg",
            "pointer-events-none w-full opacity-60",
          )}
        >
          <Icon.lock className="h-4 w-4" /> {isFree ? "Free" : priceText}
        </span>
        <p className="text-center text-[13px] text-mute">{unavailable}</p>
      </div>
    );
  }

  const label = isFree ? "Get it free" : `Unlock for ${priceText}`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && !done) buy();
      }}
      className="space-y-3"
    >
      {mode === "guest" && (
        <label className="block">
          <span className="label text-mute">Where should we send it?</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            autoComplete="email"
            inputMode="email"
            className="mt-2 h-14 w-full rounded-full border border-ink/15 bg-transparent px-5 text-[16px] outline-none transition-colors focus:border-ink"
          />
        </label>
      )}
      <motion.button
        type="submit"
        disabled={busy || done}
        whileTap={{ scale: 0.97 }}
        className={btn(done ? "primary" : "ember", "lg", "w-full")}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={done ? "done" : busy ? "busy" : "idle"}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2"
          >
            {done ? (
              <>
                <Icon.check className="h-4 w-4" /> Unlocked
              </>
            ) : busy ? (
              "Opening…"
            ) : (
              <>
                {label} <Arrow />
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      {error ? (
        <p className="text-center text-[13px] text-ember-deep" role="alert">
          {error}
        </p>
      ) : (
        <p className={cn("text-center text-[13px] text-mute")}>
          {mode === "guest" ? (
            <>
              No account needed{isFree ? "" : " · UPI, cards, netbanking"}.{" "}
              <Link
                href={loginHref}
                className="text-ink underline underline-offset-4"
              >
                Sign in
              </Link>{" "}
              to keep it in a library.
            </>
          ) : isFree ? (
            "It goes straight to your library."
          ) : (
            "Secure checkout by Razorpay · UPI, cards, netbanking"
          )}
        </p>
      )}
    </form>
  );
}
