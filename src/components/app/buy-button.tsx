"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Arrow, btn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";

type Mode = "anon" | "owner" | "unlocked" | "buy";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (e: string, cb: () => void) => void;
    };
  }
}

function loadCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function BuyButton({
  postId,
  priceText,
  isFree,
  mode,
  loginHref,
  editHref,
}: {
  postId: string;
  priceText: string;
  isFree: boolean;
  mode: Mode;
  loginHref: string;
  editHref: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const goToLibrary = () => {
    setDone(true);
    setTimeout(() => router.push(`/library?u=${postId}`), 700);
  };

  const buy = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId }),
      });
      const data = await res.json();
      if (res.status === 401) return router.push(loginHref);
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      if (data.status === "unlocked") return goToLibrary();
      if (data.status === "owner") return router.push(editHref);

      if (!(await loadCheckout()) || !window.Razorpay)
        throw new Error("Couldn't load the payment window");
      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: "INR",
        name: "Unlockzo",
        description: data.title,
        prefill: data.prefill,
        theme: { color: "#161512" },
        handler: async (response: RazorpayResponse) => {
          const verify = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verify.ok) goToLibrary();
          else
            setError(
              "Payment received but not confirmed yet — check your library in a minute.",
            );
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

  if (mode === "anon") {
    return (
      <div className="space-y-3">
        <Link href={loginHref} className={btn("ember", "lg", "w-full")}>
          {isFree ? "Sign in to get it free" : `Unlock for ${priceText}`}{" "}
          <Arrow />
        </Link>
        <p className="text-center text-[13px] text-mute">
          One-tap Google sign-in, then {isFree ? "it's yours" : "pay"}.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <motion.button
        type="button"
        onClick={buy}
        disabled={busy || done}
        whileTap={{ scale: 0.97 }}
        className={btn(done ? "primary" : "ember", "lg", "w-full")}
      >
        {done ? (
          <>
            <Icon.check className="h-4 w-4" /> Unlocked
          </>
        ) : busy ? (
          "Opening…"
        ) : (
          <>
            {isFree ? "Get it free" : `Unlock for ${priceText}`} <Arrow />
          </>
        )}
      </motion.button>
      {error ? (
        <p className="text-center text-[13px] text-ember-deep" role="alert">
          {error}
        </p>
      ) : (
        !isFree && (
          <p className="text-center text-[13px] text-mute">
            Secure checkout by Razorpay · UPI, cards, netbanking
          </p>
        )
      )}
    </div>
  );
}
