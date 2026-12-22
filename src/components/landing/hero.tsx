import Link from "next/link";
import { TicketDemo } from "@/components/landing/ticket-demo";
import { Arrow, btn } from "@/components/ui/button";
import { Magnetic, Reveal, RotatingWord, Words } from "@/components/ui/motion";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40 lg:pb-32">
      <div className="mx-auto grid max-w-[1240px] items-center gap-20 px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div>
          <Reveal y={10} className="label flex items-center gap-2.5 text-mute">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-ember" />
            </span>
            For devs &amp; creators on YouTube, Instagram, LinkedIn &amp;
            Telegram
          </Reveal>

          <h1 className="font-serif-tight mt-7 text-[clamp(46px,7vw,104px)]">
            <span className="whitespace-nowrap">
              <Words text="Your" />{" "}
            </span>
            <span className="whitespace-nowrap italic text-ember">
              <RotatingWord
                words={["prompts", "DSA sheets", "code", "notes", "templates"]}
              />
            </span>
            <br />
            <Words text="deserve a price." delay={0.2} />
          </h1>

          <Reveal
            delay={0.45}
            className="mt-8 max-w-[46ch] text-[17px] leading-relaxed text-ink/70 sm:text-[18px]"
          >
            Sell the prompt packs, DSA sheets, starter repos and notes you
            already make. Drop one link under your video or in your bio — buyers
            pay with UPI, no sign-up, and it unlocks instantly.
          </Reveal>

          <Reveal
            delay={0.55}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <Link
                href="/login?next=/dashboard/new"
                className={btn("primary", "lg")}
              >
                Start selling — it&apos;s free <Arrow />
              </Link>
            </Magnetic>
            <Link href="#how" className={btn("outline", "lg")}>
              How it works
            </Link>
          </Reveal>

          <Reveal delay={0.65}>
            <dl className="mt-14 grid max-w-[520px] grid-cols-3 gap-6 border-t border-ink/10 pt-6">
              {[
                ["Any link", "GitHub, Notion, Drive…"],
                ["10 MB", "or upload directly"],
                ["No sign-up", "for buyers — just UPI"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-serif text-[26px] leading-none">{k}</dt>
                  <dd className="mt-2 text-[13px] text-mute">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="relative lg:pl-6">
          <TicketDemo />
        </div>
      </div>
    </section>
  );
}
