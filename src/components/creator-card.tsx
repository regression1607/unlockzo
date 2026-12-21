"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { cn } from "@/components/ui/button";
import { Icon, type SocialKey } from "@/components/ui/icons";
import { toneOf } from "@/lib/constants";

export type CardData = {
  handle: string;
  name: string;
  headline: string;
  location: string;
  phone: string | null;
  image: string | null;
  tone: string;
  links: Partial<Record<SocialKey, string>>;
  since: string;
  drops: number;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** The public creator card — a physical-feeling card that tilts and catches light. */
export function CreatorCard({
  data,
  interactive = true,
  className,
}: {
  data: CardData;
  interactive?: boolean;
  className?: string;
}) {
  const t = toneOf(data.tone);
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-11, 11]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), spring);
  const glowX = useTransform(px, (v) => `${v * 100}%`);
  const glowY = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(60% 50% at ${glowX} ${glowY}, rgba(255,255,255,.3), transparent 70%)`;
  const shine = useSpring(0, { stiffness: 120, damping: 20 });

  const links = (
    Object.entries(data.links) as [SocialKey, string | undefined][]
  ).filter((entry): entry is [SocialKey, string] => Boolean(entry[1]));

  return (
    <div className={cn("[perspective:1200px]", className)}>
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          if (!interactive || e.pointerType !== "mouse" || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
          shine.set(1);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
          shine.set(0);
        }}
        style={{
          rotateX,
          rotateY,
          background: t.bg,
          color: t.fg,
          transformStyle: "preserve-3d",
        }}
        className="relative aspect-[5/7] w-full overflow-hidden rounded-[22px] shadow-[0_2px_0_rgba(0,0,0,.08),0_50px_80px_-40px_rgba(22,21,18,.6)]"
      >
        <motion.div
          className="pointer-events-none absolute inset-0 z-10"
          style={{ background: glare, opacity: shine }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            background:
              "repeating-linear-gradient(0deg, transparent 0 3px, rgba(0,0,0,.18) 3px 4px)",
          }}
        />

        <div className="relative flex h-full flex-col p-6 sm:p-7">
          <div className="flex items-start justify-between">
            <span className="label opacity-70">Creator card</span>
            <span className="font-mono text-[10px] tracking-widest opacity-60">
              {data.since}
            </span>
          </div>

          <div
            className="mt-8 flex items-center gap-4"
            style={{ transform: "translateZ(40px)" }}
          >
            {data.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.image}
                alt=""
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full object-cover ring-2 ring-current/20"
              />
            ) : (
              <span
                className="grid h-16 w-16 place-items-center rounded-full font-serif text-2xl"
                style={{ background: t.fg, color: t.bg }}
              >
                {initials(data.name)}
              </span>
            )}
            <div className="min-w-0">
              <div className="font-mono text-[12px] opacity-75">
                @{data.handle}
              </div>
              {data.location && (
                <div className="mt-1 flex items-center gap-1 text-[12px] opacity-70">
                  <Icon.pin className="h-3.5 w-3.5" />
                  <span className="truncate">{data.location}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-auto" style={{ transform: "translateZ(60px)" }}>
            <h2 className="font-serif-tight text-[clamp(40px,7vw,58px)] text-balance break-words">
              {data.name}
            </h2>
            {data.headline && (
              <p className="mt-3 max-w-[28ch] text-[14px] leading-snug opacity-80">
                {data.headline}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-end justify-between gap-4 border-t border-current/20 pt-4">
            <div>
              <div className="font-serif text-3xl leading-none">
                {data.drops}
              </div>
              <div className="label mt-1 opacity-60">
                {data.drops === 1 ? "Drop" : "Drops"}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-1.5">
              {links.map(([key, href]) => {
                const Glyph = Icon[key];
                return (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    aria-label={key}
                    className="grid h-9 w-9 place-items-center rounded-full border border-current/25 transition-colors duration-300 hover:bg-current/15"
                  >
                    <Glyph className="h-4 w-4" />
                  </a>
                );
              })}
              {data.phone && (
                <a
                  href={`tel:${data.phone}`}
                  aria-label="Call"
                  className="grid h-9 w-9 place-items-center rounded-full border border-current/25 transition-colors duration-300 hover:bg-current/15"
                >
                  <Icon.phone className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
