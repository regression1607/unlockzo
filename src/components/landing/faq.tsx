import Link from "next/link";
import { Arrow, btn } from "@/components/ui/button";
import { Magnetic, Reveal } from "@/components/ui/motion";

export const FAQ = [
  {
    q: "Do buyers need an account?",
    a: "No. They type their email, pay with UPI or card, and get a private link to what they bought on the spot — and in their inbox. If they ever sign in with Google using the same email, everything shows up in one library.",
  },
  {
    q: "What can I sell?",
    a: "Anything you made and have the right to sell: prompt packs, DSA sheets, interview notes, system design write-ups, starter repos, templates, Notion dashboards. Leaked course content and other people's paid material get taken down.",
  },
  {
    q: "Do I have to upload my files here?",
    a: "No. Most creators paste a GitHub, Notion or Google Drive link — we only reveal it after payment. If you'd rather not depend on a link, upload the file (up to 10 MB) and we deliver it with a download link that expires in five minutes.",
  },
  {
    q: "How and when do I get paid?",
    a: "You connect your own Razorpay account, so buyers pay you directly (UPI, cards, netbanking, wallets) and the money settles to your bank on Razorpay's normal schedule. Unlockzo takes 0% commission — you just pay a small monthly plan, starting free.",
  },
  {
    q: "Can a buyer just share my link with friends?",
    a: "Your public link only shows the ticket and the price. Each purchase gets its own private access link, and uploaded files download through links that expire within minutes. A Drive or Notion link can still be forwarded once someone has it, so for anything precious, upload the file instead.",
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-ink/10 py-28 sm:py-36"
    >
      <div className="mx-auto grid max-w-[1240px] gap-14 px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="label text-mute">Questions</div>
          <h2 className="font-serif-tight mt-5 text-[clamp(40px,5vw,68px)]">
            Fair things
            <br />
            <span className="italic text-mute">to ask.</span>
          </h2>
        </Reveal>
        <div className="border-t border-ink/10">
          {FAQ.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.05}>
              <details className="group border-b border-ink/10 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[18px] font-medium transition-colors hover:text-ember sm:text-[20px]">
                  {item.q}
                  <span className="relative h-4 w-4 shrink-0">
                    <span className="absolute top-1/2 left-0 h-px w-4 bg-current" />
                    <span className="absolute top-1/2 left-0 h-px w-4 rotate-90 bg-current transition-transform duration-500 ease-expo group-open:rotate-0" />
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-7 text-[16px] leading-relaxed text-ink/65">
                  {item.a}
                </p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-ember px-6 py-24 text-ink sm:py-32">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -bottom-24 font-serif text-[40vw] leading-none text-ink/[0.07] italic select-none lg:text-[30vw]"
        >
          ₹
        </div>
        <div className="relative mx-auto max-w-[1240px]">
          <Reveal>
            <h2 className="font-serif-tight max-w-[14ch] text-[clamp(52px,8.5vw,128px)]">
              Your next video could{" "}
              <span className="italic">pay for itself.</span>
            </h2>
          </Reveal>
          <Reveal
            delay={0.15}
            className="mt-12 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <Link
                href="/login?next=/dashboard/new"
                className={btn("primary", "lg")}
              >
                Make your first drop <Arrow />
              </Link>
            </Magnetic>
            <span className="text-[14px] text-ink/70">
              Takes about two minutes.
            </span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
