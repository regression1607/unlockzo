"use client";

import { motion, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/ui/motion";

const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function Counter({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 90, damping: 20 });
  const text = useTransform(spring, fmt);
  useEffect(() => spring.set(value), [spring, value]);
  return <motion.span>{text}</motion.span>;
}

export function Pricing({ feePercent }: { feePercent: number }) {
  const [price, setPrice] = useState(49);
  const [buyers, setBuyers] = useState(250);
  const gross = price * buyers;
  const keep = gross * (1 - feePercent / 100);

  return (
    <section id="pricing" className="scroll-mt-24 py-28 sm:py-40">
      <div className="mx-auto grid max-w-[1240px] items-center gap-16 px-6 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <Reveal className="label text-mute">Pricing</Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-serif-tight mt-5 text-[clamp(44px,6vw,84px)]">
              Free to start.
              <br />
              <span className="italic">{feePercent}%</span>{" "}
              <span className="text-mute">when you sell.</span>
            </h2>
          </Reveal>
          <Reveal
            delay={0.16}
            className="mt-7 max-w-[44ch] text-[16px] leading-relaxed text-ink/65"
          >
            No monthly plan, no listing fee, no limit on drops. Payment gateway
            charges are included in the {feePercent}%. Free drops cost nothing
            at all.
          </Reveal>
        </div>

        <Reveal
          delay={0.1}
          className="rounded-[26px] bg-paper-2 p-7 shadow-[inset_0_0_0_1px_rgba(22,21,18,.07)] sm:p-10"
        >
          <Slider
            label="Your price"
            value={price}
            display={fmt(price)}
            min={10}
            max={999}
            onChange={setPrice}
          />
          <Slider
            label="People who unlock"
            value={buyers}
            display={buyers.toLocaleString("en-IN")}
            min={1}
            max={2000}
            onChange={setBuyers}
          />
          <div className="mt-10 border-t border-ink/10 pt-7">
            <div className="label text-mute">You keep</div>
            <div className="font-serif-tight mt-3 text-[clamp(52px,7vw,92px)] text-ember">
              <Counter value={keep} />
            </div>
            <div className="mt-3 text-[13px] text-mute">
              from <Counter value={gross} /> in sales · paid out to your bank
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Slider({
  label,
  value,
  display,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="mt-6 block first:mt-0">
      <div className="flex items-baseline justify-between">
        <span className="label text-mute">{label}</span>
        <span className="font-mono text-[15px]">{display}</span>
      </div>
      <div className="relative mt-4 h-6">
        <div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 rounded-full bg-ink/10" />
        <div
          className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-ink"
          style={{ width: `${pct}%` }}
        />
        <div
          className="pointer-events-none absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[6px] border-ink bg-paper shadow-md"
          style={{ left: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full cursor-pointer opacity-0"
        />
      </div>
    </label>
  );
}
