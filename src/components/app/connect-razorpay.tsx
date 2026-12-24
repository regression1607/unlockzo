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
  type TestResult,
} from "@/actions/settings";
import { Arrow, btn } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { useRouter } from "next/navigation";

export function ConnectRazorpay({ submitLabel }: { submitLabel: string }) {
  const [state, action, pending] = useActionState<ConnectState, FormData>(
    connectRazorpay,
    {},
  );
  // Each submission returns a fresh state object, so a result shows once until dismissed.
  const [dismissed, setDismissed] = useState<ConnectState | null>(null);
  const router = useRouter();
  const errors = state.errors ?? {};
  const showResult = Boolean(state.ok || state.message) && dismissed !== state;
  return (
    <>
      <Popup
        open={showResult}
        tone={state.ok ? "success" : "error"}
        title={state.ok ? "Razorpay connected" : "Couldn't connect Razorpay"}
        onClose={() => {
          setDismissed(state);
          if (state.ok) router.refresh();
        }}
      >
        {state.message}
      </Popup>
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
          {state.message && !state.ok && (
            <span className="max-w-[50ch] text-[14px] text-ember-deep">
              {state.message}
            </span>
          )}
        </div>
      </form>
    </>
  );
}

export function ConnectedActions() {
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popup
        open={result !== null}
        tone={result?.ok ? "success" : "error"}
        title={result?.title ?? ""}
        onClose={() => setResult(null)}
      >
        {result?.message}
      </Popup>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await testRazorpay();
            startTransition(() => setResult(r));
          })
        }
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
            onClick={() =>
              start(async () => {
                const ok = await disconnectRazorpay();
                if (!ok)
                  startTransition(() =>
                    setResult({
                      ok: false,
                      title: "Couldn't disconnect",
                      message: "Your session expired. Sign in again.",
                    }),
                  );
              })
            }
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
