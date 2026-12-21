"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";

export function CopyLink({
  url,
  className,
  big = false,
}: {
  url: string;
  className?: string;
  big?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const display = url.replace(/^https?:\/\//, "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "group inline-flex max-w-full items-center gap-2 rounded-full border border-ink/15 bg-paper text-ink transition-colors hover:border-ink",
        big ? "py-2 pr-2 pl-5 text-[14px]" : "py-1 pr-1 pl-3 text-[12px]",
        className,
      )}
      aria-label={`Copy ${display}`}
    >
      <span className="min-w-0 truncate font-mono">{display}</span>
      <span
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-ink text-paper",
          big ? "h-9 w-24 text-[12px]" : "h-6 w-6",
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? "done" : "copy"}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-1.5"
          >
            {copied ? (
              <Icon.check className="h-3.5 w-3.5" />
            ) : (
              <Icon.copy className="h-3.5 w-3.5" />
            )}
            {big && (copied ? "Copied" : "Copy")}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
