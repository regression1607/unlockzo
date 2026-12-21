"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CreatorCard } from "@/components/creator-card";
import { Icon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/motion";

const STEPS = [
  {
    n: "01",
    title: "Sign in, make your card.",
    body: "Google sign-in, then your name, handle and where people can find you. That becomes a public card at unlockzo.in/you — the home for everything you sell.",
    visual: <CardVisual />,
  },
  {
    n: "02",
    title: "Post a drop.",
    body: "A title, a price, and the thing itself: paste a Drive, MEGA or Notion link, or upload a file up to 10 MB. It's printed as a ticket — nobody sees what's inside until they pay.",
    visual: <FormVisual />,
  },
  {
    n: "03",
    title: "Share one link.",
    body: "Every drop gets a clean link like unlockzo.in/ravi/thermodynamics. Put it under your video, in your bio, in the Telegram group. Buyers pay with UPI and it unlocks instantly.",
    visual: <LinkVisual />,
  },
];

export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 70%", "end 60%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="how" className="relative scroll-mt-24 py-28 sm:py-40">
      <div className="mx-auto grid max-w-[1240px] gap-16 px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal className="label text-mute">How it works</Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-serif-tight mt-5 text-[clamp(44px,6vw,84px)]">
              Three steps.
              <br />
              <span className="italic text-mute">Nothing to build.</span>
            </h2>
          </Reveal>
          <Reveal
            delay={0.16}
            className="mt-6 max-w-[38ch] text-[16px] leading-relaxed text-ink/65"
          >
            No storefront, no website, no inventory. You keep making videos —
            Unlockzo handles the paywall, the payment and the delivery.
          </Reveal>
        </div>

        <div ref={ref} className="relative">
          <div className="absolute top-2 bottom-2 left-[19px] w-px bg-ink/10 sm:left-[27px]">
            <motion.div
              style={{ scaleY }}
              className="h-full w-full origin-top bg-ember"
            />
          </div>
          <ol className="space-y-24">
            {STEPS.map((step) => (
              <li key={step.n} className="relative grid gap-8 pl-14 sm:pl-20">
                <Reveal className="absolute top-0 left-0">
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-paper font-mono text-[11px] sm:h-14 sm:w-14 sm:text-[12px]">
                    {step.n}
                  </span>
                </Reveal>
                <div>
                  <Reveal>
                    <h3 className="font-serif-tight text-[clamp(32px,3.6vw,48px)]">
                      {step.title}
                    </h3>
                  </Reveal>
                  <Reveal
                    delay={0.08}
                    className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-ink/65"
                  >
                    {step.body}
                  </Reveal>
                </div>
                <Reveal delay={0.14}>{step.visual}</Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function CardVisual() {
  return (
    <div className="flex items-end gap-5">
      <div className="w-[230px] shrink-0">
        <CreatorCard
          data={{
            handle: "ravi.physics",
            name: "Ravi Menon",
            headline:
              "Physics for JEE, one chapter at a time. 180k on YouTube.",
            location: "Kochi",
            phone: null,
            image: null,
            tone: "ink",
            links: { youtube: "#", instagram: "#", telegram: "#" },
            since: "EST. 2026",
            drops: 12,
          }}
        />
      </div>
      <p className="hidden max-w-[20ch] pb-4 font-serif text-[20px] leading-snug italic text-mute sm:block">
        ← move your cursor over it.
      </p>
    </div>
  );
}

function FormVisual() {
  return (
    <div className="max-w-[460px] rounded-2xl border border-ink/10 bg-paper-2/60 p-5">
      <div className="space-y-4">
        <MockField
          label="Title"
          value="Thermodynamics, handwritten — full chapter"
        />
        <div className="grid grid-cols-[1fr_1.4fr] gap-4">
          <MockField label="Price" value="₹49" />
          <div>
            <div className="label text-mute">Delivery</div>
            <div className="mt-2 flex rounded-full bg-ink/5 p-1 text-[13px]">
              <span className="flex-1 rounded-full bg-ink py-1.5 text-center text-paper">
                Link
              </span>
              <span className="flex-1 py-1.5 text-center text-mute">
                Upload ≤ 10 MB
              </span>
            </div>
          </div>
        </div>
        <MockField label="Link" value="drive.google.com/file/d/1x…" mono />
      </div>
    </div>
  );
}

function MockField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="label text-mute">{label}</div>
      <div
        className={`mt-2 truncate border-b border-ink/20 pb-2 text-[15px] ${mono ? "font-mono text-[13px]" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}

function LinkVisual() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() => setCopied(true)}
      className="group flex w-full max-w-[460px] items-center gap-3 rounded-full border border-ink/15 bg-paper py-2 pr-2 pl-5 text-left transition-colors hover:border-ink"
    >
      <span className="min-w-0 flex-1 truncate font-mono text-[13px]">
        <span className="text-mute">unlockzo.in/</span>ravi/thermodynamics
      </span>
      <span className="relative grid h-9 w-24 place-items-center overflow-hidden rounded-full bg-ink text-[12px] font-medium text-paper">
        <motion.span
          animate={{ y: copied ? "-150%" : "0%" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute flex items-center gap-1.5"
        >
          <Icon.copy className="h-3.5 w-3.5" /> Copy
        </motion.span>
        <motion.span
          animate={{ y: copied ? "0%" : "150%" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute flex items-center gap-1.5"
        >
          <Icon.check className="h-3.5 w-3.5" /> Copied
        </motion.span>
      </span>
    </button>
  );
}
