"use client";

import Link from "next/link";
import { useState } from "react";
import { Arrow, btn } from "@/components/ui/button";

export function FindPurchases() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<
    "idle" | "busy" | "sent" | "off" | "error"
  >("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    const res = await fetch("/api/access/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return setState("sent");
    if (data.error === "email_off") return setState("off");
    setError(data.error ?? "Something went wrong");
    setState("error");
  };

  if (state === "sent") {
    return (
      <div className="mt-10 rounded-[22px] bg-moss p-7 text-paper">
        <p className="font-serif text-[28px] leading-tight">
          Check your inbox.
        </p>
        <p className="mt-2 text-[15px] text-paper/75">
          If {email} has bought anything, the links are on their way. It can
          take a minute.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-10 space-y-4">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@gmail.com"
        autoComplete="email"
        className="h-14 w-full rounded-full border border-ink/15 bg-transparent px-5 text-[16px] outline-none focus:border-ink"
      />
      <button
        className={btn("primary", "lg", "w-full")}
        disabled={state === "busy"}
      >
        {state === "busy" ? "Sending…" : "Email me my links"} <Arrow />
      </button>
      {state === "off" && (
        <p className="text-[14px] text-ember-deep">
          Email isn&apos;t set up yet. Write to us from the{" "}
          <Link href="/legal/contact" className="underline">
            contact page
          </Link>{" "}
          and we&apos;ll send your links.
        </p>
      )}
      {state === "error" && (
        <p className="text-[14px] text-ember-deep">{error}</p>
      )}
      <p className="pt-4 text-[14px] text-mute">
        Bought while signed in?{" "}
        <Link
          href="/login?next=/library"
          className="text-ink underline underline-offset-4"
        >
          Open your library
        </Link>
        .
      </p>
    </form>
  );
}
