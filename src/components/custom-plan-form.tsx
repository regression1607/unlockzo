"use client";

import { useState } from "react";
import { Arrow, btn, cn } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";

const NEEDS = [
  "More downloads",
  "Larger files",
  "More storage",
  "Team seats",
  "White-label",
  "API access",
  "Other",
];

export function CustomPlanForm() {
  const [needs, setNeeds] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    setErrors({});
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.get("name"),
        email: f.get("email"),
        phone: f.get("phone"),
        company: f.get("company"),
        volume: f.get("volume"),
        message: f.get("message"),
        website: f.get("website"),
        needs,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return setState("sent");
    setErrors(data.errors ?? { form: data.error ?? "Something went wrong" });
    setState("idle");
  };

  if (state === "sent") {
    return (
      <div className="rounded-[22px] bg-moss p-8 text-paper">
        <p className="font-serif text-[32px] leading-tight">
          Thanks — we&apos;ve got it.
        </p>
        <p className="mt-2 text-[15px] text-paper/75">
          We&apos;ll reply to your email within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Your name" error={errors.name}>
          <Input name="name" required maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
          />
        </Field>
        <Field label="Phone (optional)" error={errors.phone}>
          <Input
            name="phone"
            inputMode="tel"
            maxLength={20}
            autoComplete="tel"
          />
        </Field>
        <Field label="Company / channel" error={errors.company}>
          <Input name="company" maxLength={120} />
        </Field>
      </div>
      <Field label="Expected downloads per month" error={errors.volume}>
        <Input name="volume" maxLength={60} placeholder="e.g. 50,000" />
      </Field>
      <div>
        <div className="label text-mute">What do you need?</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {NEEDS.map((n) => {
            const on = needs.includes(n);
            return (
              <button
                key={n}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setNeeds((v) => (on ? v.filter((x) => x !== n) : [...v, n]))
                }
                className={cn(
                  "rounded-full border px-4 py-2 text-[13px] transition-colors",
                  on
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/15 hover:border-ink/50",
                )}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>
      <Field label="Anything else" error={errors.message}>
        <Textarea
          name="message"
          maxLength={2000}
          rows={4}
          placeholder="Tell us about your audience and what you sell."
        />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <button className={btn("primary", "lg")} disabled={state === "busy"}>
          {state === "busy" ? "Sending…" : "Send request"} <Arrow />
        </button>
        {errors.form && (
          <span className="text-[14px] text-ember-deep">{errors.form}</span>
        )}
      </div>
    </form>
  );
}
