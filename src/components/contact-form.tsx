"use client";

import { useState } from "react";
import { DraftReady, type Draft } from "@/components/draft-ready";
import { Arrow, btn, cn } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { composeLinks, detailLines } from "@/lib/contact";

const TOPICS = [
  "Help with a purchase",
  "Seller / account help",
  "Report a drop",
  "Grievance",
  "Something else",
] as const;

export function ContactForm() {
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [draft, setDraft] = useState<Draft | null>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const name = get("name").trim();
    const text = [
      "Hi Unlockzo team,",
      "",
      get("message").trim(),
      "",
      "—",
      detailLines([
        ["Topic", topic],
        ["Name", name],
        ["Email", get("email")],
        ["Drop / order link", get("link")],
      ]),
    ].join("\n");
    const links = composeLinks(`${topic} — ${name}`, text);
    // Opened synchronously inside the submit gesture so popup blockers allow it.
    window.open(links.gmail, "_blank", "noopener,noreferrer");
    setDraft({ ...links, text });
  };

  if (draft) {
    return <DraftReady draft={draft} onBack={() => setDraft(null)} />;
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <div>
        <div className="label text-mute">What&apos;s it about?</div>
        <div className="mt-3 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={cn(
                "rounded-full border px-4 py-2 text-[13px] transition-colors",
                topic === t
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/15 hover:border-ink/50",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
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
      </div>
      <Field label="Drop or order link (optional)">
        <Input
          name="link"
          maxLength={300}
          placeholder="unlockzo.in/handle/drop"
        />
      </Field>
      <Field label="Message">
        <Textarea
          name="message"
          required
          maxLength={2000}
          rows={5}
          placeholder="Tell us what happened and how we can help."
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
