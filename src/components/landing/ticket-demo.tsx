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
import { cn } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";

type Phase = "locked" | "paying" | "unlocked";
const ORDER: Phase[] = ["locked", "paying", "unlocked"];
const EASE = [0.16, 1, 0.3, 1] as const;

const DROPS = [
  {
    tone: "ember",
    title: "180 DSA problems, sorted by pattern",
    category: "dsa",
    format: "XLSX · 180 rows",
    price: "₹99",
    handle: "code.with.aman",
    serial: "№ 007",
    file: "dsa-patterns-sheet.xlsx",
    size: "1.2 MB",
  },
  {
    tone: "butter",
    title: "Next.js SaaS starter — auth + payments",
    category: "code",
    format: "GitHub",
    price: "₹299",
    handle: "dev.kabir",
    serial: "№ 031",
    file: "github.com/dev-kabir/saas-starter",
    size: "Private repo",
  },
  {
    tone: "moss",
    title: "120 ChatGPT prompts for cold emails",
    category: "prompts",
    format: "Notion",
    price: "₹149",
    handle: "promptsbypriya",
    serial: "№ 014",
    file: "Cold email prompt pack",
    size: "Notion page",
  },
] as const;

/** Where each stack position sits: 0 is the front ticket, 2 the one furthest back. */
const SLOTS = [
  { x: "0%", y: 0, rotate: -1.5, scale: 1 },
  { x: "3%", y: -54, rotate: 4.5, scale: 0.94 },
  { x: "-2%", y: -108, rotate: -7, scale: 0.88 },
];

export function TicketDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "-10% 0px" });
  const [phase, setPhase] = useState<Phase>("locked");
  // order[slot] = index into DROPS
  const [order, setOrder] = useState([0, 1, 2]);
  const [lifting, setLifting] = useState<{ drop: number; from: number } | null>(
    null,
  );
  const front = DROPS[order[0]!]!;

  useEffect(() => {
    if (!visible) return;
    const id = setInterval(
      () => setPhase((p) => ORDER[(ORDER.indexOf(p) + 1) % ORDER.length]!),
      2600,
    );
    return () => clearInterval(id);
  }, [visible, order]);

  const bringToFront = (drop: number) => {
    if (order[0] === drop) return;
    setLifting({ drop, from: order.indexOf(drop) });
    setPhase("locked");
    setOrder((o) => [drop, ...o.filter((d) => d !== drop)]);
  };

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });
  const tiltX = useTransform(sx, (v) => v * 12);
  const tiltY = useTransform(sy, (v) => v * 8);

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
        style={{ x: tiltX, y: tiltY }}
        className="relative mt-28 aspect-[2.2/1]"
      >
        {DROPS.map((drop, i) => {
          const slot = order.indexOf(i);
          const to = SLOTS[slot]!;
          const isFront = slot === 0;
          const isLifting = lifting?.drop === i;
          const from = SLOTS[lifting?.from ?? 0]!;
          return (
            <motion.button
              key={drop.serial}
              type="button"
              aria-label={
                isFront ? drop.title : `Bring “${drop.title}” to the front`
              }
              aria-pressed={isFront}
              onClick={() => bringToFront(i)}
              initial={{
                opacity: 0,
                x: "0%",
                y: to.y + 60,
                rotate: 0,
                scale: to.scale,
              }}
              animate={
                isLifting
                  ? {
                      opacity: 1,
                      // Rise up out of the stack, then drop down onto the front.
                      x: [from.x, "7%", to.x],
                      y: [from.y, from.y - 110, to.y],
                      rotate: [from.rotate, -5, to.rotate],
                      scale: [from.scale, 1.05, to.scale],
                    }
                  : { opacity: 1, ...to }
              }
              transition={
                isLifting
                  ? { duration: 0.85, times: [0, 0.45, 1], ease: EASE }
                  : {
                      type: "spring",
                      stiffness: 170,
                      damping: 22,
                      opacity: { duration: 0.6, delay: 0.15 + slot * 0.15 },
                    }
              }
              onAnimationComplete={() => isLifting && setLifting(null)}
              style={{ zIndex: isLifting ? 30 : 10 - slot }}
              className={cn(
                "group absolute inset-0 block origin-center rounded-[14px] text-left outline-offset-4",
                isFront ? "cursor-default" : "cursor-pointer",
              )}
            >
              <span
                className={cn(
                  "block transition-transform duration-500 ease-expo",
                  !isFront &&
                    "group-hover:-translate-y-3 group-hover:-rotate-1",
                )}
              >
                <Ticket
                  size="md"
                  tone={drop.tone}
                  title={drop.title}
                  category={drop.category}
                  format={drop.format}
                  price={drop.price}
                  handle={drop.handle}
                  serial={drop.serial}
                />
              </span>
            </motion.button>
          );
        })}
        <div className="pointer-events-none absolute inset-0 z-20 rotate-[-1.5deg]">
          <Padlock open={phase === "unlocked"} />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE, delay: 0.7 }}
        className="relative z-20 mx-auto -mt-3 w-[86%] rounded-2xl bg-paper p-4 shadow-[0_0_0_1px_rgba(22,21,18,.08),0_30px_50px_-30px_rgba(22,21,18,.5)]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {phase === "locked" && (
            <Row key={`locked-${front.serial}`}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink/5">
                <Icon.lock className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium blur-[5px]">
                  {front.file}
                </div>
                <div className="text-[12px] text-mute">
                  Locked · pay once, no sign-up
                </div>
              </div>
              <span className="rounded-full bg-ink px-3 py-1.5 text-[12px] font-medium text-paper">
                Unlock {front.price}
              </span>
            </Row>
          )}
          {phase === "paying" && (
            <Row key={`paying-${front.serial}`}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink font-mono text-[10px] font-medium text-paper">
                UPI
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium">
                  Paying {front.price} to @{front.handle}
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
            <Row key={`unlocked-${front.serial}`}>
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
                  {front.file}
                </div>
                <div className="text-[12px] text-mute">
                  {front.size} · unlocked just now
                </div>
              </div>
              <span className="rounded-full border border-ink/15 px-3 py-1.5 text-[12px] font-medium">
                {front.size.endsWith("MB") ? "Download" : "Open"}
              </span>
            </Row>
          )}
        </AnimatePresence>
      </motion.div>

      <p className="mt-5 text-center font-mono text-[11px] tracking-wide text-mute">
        tap a ticket to bring it up
      </p>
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
    <div className="absolute -top-5 right-3 grid h-12 w-12 sm:-right-4 place-items-center rounded-full bg-paper text-ink shadow-[0_10px_30px_-12px_rgba(22,21,18,.6)]">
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
