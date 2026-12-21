"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Ticket } from "@/components/ticket";
import { Icon } from "@/components/ui/icons";
import { Reveal, Words } from "@/components/ui/motion";

const LINK = "unlockzo.in/ravi/thermodynamics";

const PLACES = [
  ["YouTube", "Description, pinned comment and channel links."],
  ["Instagram", "Bio link, or a story link sticker with your own words."],
  ["WhatsApp & Telegram", "Paste the link — it unfolds into a ticket preview."],
];

export function WhereItLives() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let i = 0;
    const start = setTimeout(() => {
      const id = setInterval(() => {
        i += 1;
        setTyped(i);
        if (i >= LINK.length) clearInterval(id);
      }, 45);
    }, 600);
    return () => clearTimeout(start);
  }, [inView]);

  return (
    <section
      id="where"
      className="relative scroll-mt-24 overflow-hidden bg-ink py-28 text-paper sm:py-40"
    >
      <div className="mx-auto grid max-w-[1240px] items-center gap-20 px-6 lg:grid-cols-2">
        <div>
          <Reveal className="label text-paper/45">Where it lives</Reveal>
          <h2 className="font-serif-tight mt-5 text-[clamp(44px,6vw,84px)]">
            <Words inView text="Right under your video," />{" "}
            <span className="italic text-ember">
              <Words inView text="where they already are." delay={0.2} />
            </span>
          </h2>
          <Reveal
            delay={0.2}
            className="mt-7 max-w-[44ch] text-[16px] leading-relaxed text-paper/60"
          >
            Links read like they belong to you — your handle, then the name of
            the thing. No shorteners, no tracking gibberish, nothing that looks
            like spam to YouTube.
          </Reveal>
          <ul className="mt-12 space-y-0 border-t border-paper/10">
            {PLACES.map(([title, body], i) => (
              <Reveal key={title} delay={0.25 + i * 0.07}>
                <li className="flex gap-5 border-b border-paper/10 py-5">
                  <span className="font-mono text-[11px] text-paper/35">
                    0{i + 1}
                  </span>
                  <div>
                    <div className="text-[16px] font-medium">{title}</div>
                    <div className="mt-1 text-[14px] text-paper/55">{body}</div>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>

        <div ref={ref} className="relative">
          <Reveal className="rounded-[20px] bg-[#0f0f0e] p-3 shadow-[0_0_0_1px_rgba(255,255,255,.06)]">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-[radial-gradient(80%_80%_at_30%_30%,#3a3833,#1a1916)]">
              <div className="absolute top-6 left-6 font-serif text-[clamp(26px,3.4vw,44px)] leading-[0.95] text-paper/90">
                ΔU = Q − W
                <div className="mt-2 font-sans text-[12px] tracking-wide text-paper/40">
                  Chapter 6 · in 40 minutes
                </div>
              </div>
              <span className="absolute inset-0 m-auto grid h-14 w-20 place-items-center rounded-2xl bg-ember/95">
                <span className="ml-1 h-0 w-0 border-y-[9px] border-l-[15px] border-y-transparent border-l-paper" />
              </span>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-paper/15">
                <motion.div
                  className="h-full bg-ember"
                  initial={{ width: "0%" }}
                  whileInView={{ width: "62%" }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 2.4,
                    ease: [0.16, 1, 0.3, 1],
                    delay: 0.3,
                  }}
                />
              </div>
            </div>
            <div className="px-2 pt-4 pb-2">
              <div className="text-[16px] font-medium">
                Thermodynamics in 40 minutes | JEE 2027 one-shot
              </div>
              <div className="mt-3 rounded-xl bg-paper/[0.06] p-4 text-[14px] leading-relaxed">
                <div className="font-medium text-paper/90">
                  184K views · 3 days ago
                </div>
                <p className="mt-2 text-paper/70">
                  Everything in chapter 6 — first law, cycles, entropy, and 14
                  PYQs.
                </p>
                <p className="mt-3 text-paper/90">
                  Full handwritten notes of this chapter ↓
                </p>
                <p className="mt-0.5 font-mono text-[13px] text-[#7fb2ff]">
                  {LINK.slice(0, typed)}
                  <span className="ml-px inline-block h-[1.05em] w-[7px] translate-y-[2px] animate-blink bg-[#7fb2ff]/80" />
                </p>
                <p className="mt-3 text-paper/45">
                  00:00 Intro · 04:12 First law · 17:40 Cycles…
                </p>
              </div>
            </div>
          </Reveal>

          <motion.div
            initial={{ opacity: 0, y: 30, rotate: 0 }}
            animate={
              typed >= LINK.length ? { opacity: 1, y: 0, rotate: 3 } : {}
            }
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            className="relative mt-6 ml-auto w-[270px] rounded-2xl rounded-br-sm bg-[#1f2c26] p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)] lg:absolute lg:-right-10 lg:-bottom-40 lg:mt-0"
          >
            <div className="overflow-hidden rounded-xl bg-[#17221d]">
              <div className="p-2">
                <Ticket
                  size="sm"
                  tone="ember"
                  title="Thermodynamics, handwritten — full chapter"
                  category="notes"
                  format="PDF"
                  price="₹49"
                  handle="ravi.physics"
                  serial="№ 007"
                />
              </div>
              <div className="px-3 pt-1 pb-3">
                <div className="text-[13px] font-medium text-paper/90">
                  Thermodynamics, handwritten — full chapter
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-paper/45">
                  <Icon.link className="h-3 w-3" /> unlockzo.in
                </div>
              </div>
            </div>
            <div className="px-2 pt-2 pb-1 font-mono text-[11px] text-[#7fb2ff]">
              {LINK}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
