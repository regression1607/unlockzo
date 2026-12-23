"use client";

import {
  startTransition,
  useActionState,
  useState,
  useTransition,
} from "react";
import {
  connectRazorpay,
  disconnectRazorpay,
  testRazorpay,
  type ConnectState,
} from "@/actions/settings";
import { Arrow, btn } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function ConnectRazorpay({ submitLabel }: { submitLabel: string }) {
  const [state, action, pending] = useActionState<ConnectState, FormData>(
    connectRazorpay,
    {},
  );
  const errors = state.errors ?? {};
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-6"
      autoComplete="off"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Key ID" error={errors.keyId}>
          <Input
            name="keyId"
            required
            placeholder="rzp_live_…"
            spellCheck={false}
            className="font-mono text-[14px]"
          />
        </Field>
        <Field label="Key Secret" error={errors.keySecret}>
          <Input
            name="keySecret"
            type="password"
            required
            spellCheck={false}
            className="font-mono text-[14px]"
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button className={btn("primary", "md")} disabled={pending}>
          {pending ? "Checking with Razorpay…" : submitLabel} <Arrow />
        </button>
        {state.message && (
          <span className="max-w-[50ch] text-[14px] text-ember-deep">
            {state.message}
          </span>
        )}
        {state.ok && <span className="text-[14px] text-moss">Connected.</span>}
      </div>
    </form>
  );
}

export function ConnectedActions() {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => testRazorpay())}
        className={btn("outline", "sm")}
      >
        {pending ? "Testing…" : "Test connection"}
      </button>
      {confirm ? (
        <>
          <span className="text-[13px]">
            Paid drops stop selling until you reconnect.
          </span>
          <button
            type="button"
            disabled={pending}
            onClick={() => start(() => disconnectRazorpay())}
            className={btn("ember", "sm")}
          >
            Disconnect
          </button>
          <button
            type="button"
            onClick={() => setConfirm(false)}
            className={btn("ghost", "sm")}
          >
            Keep
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setConfirm(true)}
          className={btn("ghost", "sm")}
        >
          Disconnect
        </button>
      )}
    </div>
  );
}
