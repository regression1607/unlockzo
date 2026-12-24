"use client";

import { useState } from "react";
import { btn } from "@/components/ui/button";
import { SUPPORT_EMAIL } from "@/lib/contact";

const onDark = btn(
  "outline",
  "sm",
  "border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink",
);

export type Draft = { gmail: string; mailto: string; text: string };

/** Shown after the form opens Gmail: what to do next, plus fallbacks if Gmail didn't open. */
export function DraftReady({
  draft,
  onBack,
}: {
  draft: Draft;
  onBack: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard
      .writeText(`To: ${SUPPORT_EMAIL}\n\n${draft.text}`)
      .catch(() => {});
    setCopied(true);
  };

  return (
    <div className="rounded-[22px] bg-moss p-8 text-paper">
      <p className="font-serif text-[32px] leading-tight">
        Almost done — press Send.
      </p>
      <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-paper/75">
        We opened Gmail in a new tab with your details filled in, addressed to{" "}
        <span className="font-medium text-paper">{SUPPORT_EMAIL}</span>. Just
        hit Send there — we reply within 24 hours.
      </p>
      <div className="mt-7 flex flex-wrap gap-2">
        <a
          href={draft.gmail}
          target="_blank"
          rel="noopener noreferrer"
          className={onDark}
        >
          Open Gmail again
        </a>
        <a href={draft.mailto} className={onDark}>
          Use my mail app
        </a>
        <button type="button" onClick={copy} className={onDark}>
          {copied ? "Copied ✓" : "Copy details"}
        </button>
        <button
          type="button"
          onClick={onBack}
          className={btn("ghost", "sm", "text-paper/70")}
        >
          Edit
        </button>
      </div>
    </div>
  );
}
