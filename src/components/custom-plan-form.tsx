"use client";

import { useState } from "react";
import { Arrow, btn, cn } from "@/components/ui/button";
import { DraftReady, type Draft } from "@/components/draft-ready";
import { Field, Input, Textarea } from "@/components/ui/field";
import { composeLinks, detailLines } from "@/lib/contact";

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
  const [draft, setDraft] = useState<Draft | null>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const name = get("name").trim();
    const text = [
      "Hi Unlockzo team,",
      "",
      "I'd like a Custom plan. My details:",
      "",
      detailLines([
        ["Name", name],
        ["Email", get("email")],
        ["Phone", get("phone")],
        ["Company / channel", get("company")],
        ["Expected downloads per month", get("volume")],
        ["Needs", needs.join(", ")],
      ]),
      ...(get("message").trim() ? ["", get("message").trim()] : []),
      "",
      "Thanks,",
      name,
    ].join("\n");
    const links = composeLinks(`Custom plan request — ${name}`, text);
    // Opened synchronously inside the submit gesture so popup blockers allow it.
    window.open(links.gmail, "_blank", "noopener,noreferrer");
    setDraft({ ...links, text });
  };

  if (draft) {
    return <DraftReady draft={draft} onBack={() => setDraft(null)} />;
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Your name">
          <Input name="name" required maxLength={80} autoComplete="name" />
        </Field>
        <Field label="Email">
          <Input
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
          />
        </Field>
        <Field label="Phone (optional)">
          <Input
            name="phone"
            inputMode="tel"
            maxLength={20}
            autoComplete="tel"
          />
        </Field>
        <Field label="Company / channel">
          <Input name="company" maxLength={120} />
        </Field>
      </div>
      <Field label="Expected downloads per month">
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
      <Field label="Anything else">
        <Textarea
          name="message"
          maxLength={2000}
          rows={4}
          placeholder="Tell us about your audience and what you sell."
        />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <button className={btn("primary", "lg")}>
          Send via Gmail <Arrow />
        </button>
        <span className="text-[13px] text-mute">
          Opens Gmail with everything filled in — you just press Send.
        </span>
      </div>
    </form>
  );
}
