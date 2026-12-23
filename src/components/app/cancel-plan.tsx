"use client";

import { useState, useTransition } from "react";
import { cancelPlan } from "@/actions/settings";
import { btn } from "@/components/ui/button";

export function CancelPlan({ endsOn }: { endsOn: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3 text-[14px]">
      {confirming ? (
        <>
          <span>
            Cancel? You keep your plan until {endsOn}, then move to Free.
          </span>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => setMessage((await cancelPlan()).message ?? ""))
            }
            className={btn("ember", "sm")}
          >
            Yes, cancel
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className={btn("ghost", "sm")}
          >
            Keep it
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="text-mute underline underline-offset-4 hover:text-ink"
        >
          Cancel plan
        </button>
      )}
      {message && <span className="text-ember-deep">{message}</span>}
    </div>
  );
}
