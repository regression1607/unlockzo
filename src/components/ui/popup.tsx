"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { btn } from "@/components/ui/button";

export type PopupTone = "success" | "error" | "info";

const ICON: Record<PopupTone, { mark: string; className: string }> = {
  success: { mark: "✓", className: "bg-moss text-paper" },
  error: { mark: "!", className: "bg-ember text-paper" },
  info: { mark: "i", className: "bg-ink text-paper" },
};

/** Centered result dialog. Closes on OK, backdrop click or Escape. */
export function Popup({
  open,
  tone,
  title,
  children,
  onClose,
}: {
  open: boolean;
  tone: PopupTone;
  title: string;
  children?: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Portal to <body> so a transformed or z-indexed ancestor (e.g. an animated card)
  // can't trap the overlay underneath its own content.
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/30 p-5 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="popup-title"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-3xl bg-paper p-7 shadow-[0_0_0_1px_rgba(22,21,18,.08),0_30px_60px_-24px_rgba(22,21,18,.55)]"
          >
            <span
              className={`grid h-11 w-11 place-items-center rounded-full text-[18px] font-semibold ${ICON[tone].className}`}
            >
              {ICON[tone].mark}
            </span>
            <h2
              id="popup-title"
              className="font-serif-tight mt-5 text-[30px] leading-[1.05]"
            >
              {title}
            </h2>
            {children && (
              <div className="mt-3 text-[15px] leading-relaxed text-ink/70">
                {children}
              </div>
            )}
            <button
              type="button"
              autoFocus
              onClick={onClose}
              className={btn("primary", "md", "mt-7 w-full justify-center")}
            >
              OK
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const noopSubscribe = () => () => {};
