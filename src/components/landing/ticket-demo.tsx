"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Ticket } from "@/components/ticket";
import { Icon } from "@/components/ui/icons";

type Phase = "locked" | "paying" | "unlocked";
const ORDER: Phase[] = ["locked", "paying", "unlocked"];
const EASE = [0.16, 1, 0.3, 1] as const;

export function TicketDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "-10% 0px" });
  const [phase, setPhase] = useState<Phase>("locked");

  useEffect(() => {
    if (!visible) return;
    const id = setInterval(
      () => setPhase((p) => ORDER[(ORDER.indexOf(p) + 1) % ORDER.length]!),
      2600,
    );
    return () => clearInterval(id);
  }, [visible]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });
  const backX = useTransform(sx, (v) => v * -18);
  const backY = useTransform(sy, (v) => v * -12);
  const frontX = useTransform(sx, (v) => v * 14);
  const frontY = useTransform(sy, (v) => v * 10);

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-[520px] select-none"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.div
        style={{ x: backX, y: backY }}
        className="absolute inset-x-6 -top-14"
      >
        <motion.div
          initial={{ opacity: 0, rotate: 0, y: 40 }}
          animate={{ opacity: 1, rotate: -7, y: 0 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
        >
          <Ticket
            size="sm"
            tone="moss"
            title="Resume that got me into a Big-4 firm"
            category="template"
            format="DOCX"
            price="₹99"
            handle="neha.writes"
            serial="№ 014"
          />
        </motion.div>
      </motion.div>
      <motion.div
        style={{ x: backX, y: backY }}
        className="absolute inset-x-2 -top-3"
      >
        <motion.div
          initial={{ opacity: 0, rotate: 0, y: 40 }}
          animate={{ opacity: 1, rotate: 4.5, y: 0 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.35 }}
        >
          <Ticket
            size="sm"
            tone="butter"
            title="Lightroom presets — Jaipur golden hour"
            category="presets"
            format="ZIP"
            price="₹149"
            handle="frames.by.kabir"
            serial="№ 031"
          />
        </motion.div>
      </motion.div>

      <motion.div style={{ x: frontX, y: frontY }} className="relative pt-16">
        <motion.div
          initial={{ opacity: 0, y: 60, rotate: 3 }}
          animate={{ opacity: 1, y: 0, rotate: -1.5 }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.15 }}
          className="relative"
        >
          <Ticket
            size="md"
            tone="ember"
            title="Thermodynamics, handwritten — full chapter"
            category="notes"
            format="PDF · 38 pages"
            price="₹49"
            handle="ravi.physics"
            serial="№ 007"
          />
          <Padlock open={phase === "unlocked"} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.7 }}
          className="relative mx-auto -mt-3 w-[86%] rounded-2xl bg-paper p-4 shadow-[0_0_0_1px_rgba(22,21,18,.08),0_30px_50px_-30px_rgba(22,21,18,.5)]"
        >
          <AnimatePresence mode="wait" initial={false}>
            {phase === "locked" && (
              <Row key="locked">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink/5">
                  <Icon.lock className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-medium blur-[5px]">
                    thermo-chapter-notes.pdf
                  </div>
                  <div className="text-[12px] text-mute">
                    Locked · pay once, keep forever
                  </div>
                </div>
                <span className="rounded-full bg-ink px-3 py-1.5 text-[12px] font-medium text-paper">
                  Unlock ₹49
                </span>
              </Row>
            )}
            {phase === "paying" && (
              <Row key="paying">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink font-mono text-[10px] font-medium text-paper">
                  UPI
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-medium">
                    Paying ₹49 to @ravi.physics
                  </div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
                    <motion.div
                      className="h-full rounded-full bg-ember"
                      initial={{ width: "8%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 2.1, ease: [0.65, 0, 0.35, 1] }}
                    />
                  </div>
                </div>
              </Row>
            )}
            {phase === "unlocked" && (
              <Row key="unlocked">
                <motion.span
                  initial={{ scale: 0.4, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 16 }}
                  className="grid h-10 w-10 place-items-center rounded-xl bg-moss text-paper"
                >
                  <Icon.check className="h-[18px] w-[18px]" />
                </motion.span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-medium">
                    thermo-chapter-notes.pdf
                  </div>
                  <div className="text-[12px] text-mute">
                    4.2 MB · unlocked just now
                  </div>
                </div>
                <span className="rounded-full border border-ink/15 px-3 py-1.5 text-[12px] font-medium">
                  Download
                </span>
              </Row>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
      transition={{ duration: 0.45, ease: EASE }}
      className="flex items-center gap-3"
    >
      {children}
    </motion.div>
  );
}

function Padlock({ open }: { open: boolean }) {
  return (
    <div className="absolute -top-5 -right-4 grid h-12 w-12 place-items-center rounded-full bg-paper text-ink shadow-[0_10px_30px_-12px_rgba(22,21,18,.6)]">
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
        <motion.path
          d="M8 11V7.5a4 4 0 0 1 8 0V11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          animate={
            open ? { y: -3, rotate: -28, x: -1 } : { y: 0, rotate: 0, x: 0 }
          }
          style={{ originX: "16px", originY: "11px" }}
          transition={{ type: "spring", stiffness: 300, damping: 14 }}
        />
        <rect
          x="5"
          y="10.5"
          width="14"
          height="10"
          rx="2.5"
          fill={open ? "var(--color-moss)" : "var(--color-ink)"}
        />
        <circle cx="12" cy="15.5" r="1.4" fill="var(--color-paper)" />
      </svg>
    </div>
  );
}
