import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PublicFooter, PublicHeader } from "@/components/site/public-header";

const CONTACT = "support@unlockzo.in";
const UPDATED = "21 December 2026";

const DOCS: Record<string, { title: string; sections: [string, string][] }> = {
  terms: {
    title: "Terms of use",
    sections: [
      [
        "What Unlockzo is",
        "Unlockzo lets creators sell access to digital content — files they upload or links they share — and lets buyers pay to unlock it. Unlockzo is an intermediary: creators own and are responsible for what they sell.",
      ],
      [
        "Accounts",
        "Sellers sign in with Google and must complete a profile with accurate details, including a working Indian mobile number. Buyers can purchase with just an email address; each purchase comes with a private access link that you should keep to yourself. You are responsible for activity on your account and your links.",
      ],
      [
        "What you can sell",
        "Only content you created or have the right to sell. No pirated material, other people's paid courses, leaked papers, malware, adult content, or anything illegal in India. We may remove drops and suspend accounts that break these rules, and we act on valid takedown requests.",
      ],
      [
        "Payments and fees",
        "Buyers pay through Razorpay. Unlockzo keeps a platform fee (shown on the pricing page) and the rest is settled to the creator after a holding period that covers refunds and disputes. Creators are responsible for their own taxes.",
      ],
      [
        "Delivery",
        "Uploaded files are delivered through short-lived download links. For external links, the creator is responsible for keeping the link working. Buyers can report broken links to us.",
      ],
      [
        "Liability",
        "Content is provided by creators, not Unlockzo. To the extent permitted by law, our liability is limited to the amount you paid for the drop in question.",
      ],
    ],
  },
  privacy: {
    title: "Privacy policy",
    sections: [
      [
        "What we collect",
        "For buyers: the email you enter at checkout. For sellers and signed-in users: your Google name, email and photo; the profile details you enter (handle, headline, bio, city, social links, mobile number); what you sell and buy; and basic technical logs such as IP address for security and rate limiting.",
      ],
      [
        "What we don't collect",
        "Card, UPI and bank details are handled by Razorpay. We never see or store them.",
      ],
      [
        "How it's used",
        "To run your account, show your public card, process payments and payouts, prevent fraud and abuse, and contact you about your account. Your phone number is private unless you choose to show it on your card.",
      ],
      [
        "Sharing",
        "With Razorpay (payments), Google (sign-in), our hosting and storage providers, and authorities where the law requires it. We don't sell your data.",
      ],
      [
        "Your choices",
        `You can edit your profile any time. To delete your account and data, write to ${CONTACT}. Records of completed payments are kept as long as the law requires.`,
      ],
    ],
  },
  refunds: {
    title: "Refund policy",
    sections: [
      [
        "Digital goods",
        "Because drops are delivered instantly, purchases are generally final once unlocked.",
      ],
      [
        "When we refund",
        "If a drop's link is dead, the file is not what the listing described, or you were charged twice, write to us within 7 days of purchase. If the creator can't fix it, we refund you in full to the original payment method.",
      ],
      [
        "How long it takes",
        "Approved refunds are processed within 5–7 working days, depending on your bank.",
      ],
    ],
  },
  contact: {
    title: "Contact & grievances",
    sections: [
      [
        "Support",
        `Questions about a purchase, payouts or your account: ${CONTACT}.`,
      ],
      [
        "Report a drop",
        `To report copyright infringement, pirated material or anything harmful, email ${CONTACT} with the drop's link and the reason. Rights holders should include proof of ownership.`,
      ],
      [
        "Grievance officer",
        `Under the IT Rules, 2021, complaints can be addressed to our Grievance Officer at ${CONTACT}. We acknowledge within 24 hours and resolve within 15 days.`,
      ],
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }));
}

export async function generateMetadata(
  props: PageProps<"/legal/[doc]">,
): Promise<Metadata> {
  const { doc } = await props.params;
  return { title: DOCS[doc]?.title ?? "Not found" };
}

export default function LegalPage(props: PageProps<"/legal/[doc]">) {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto min-h-[60vh] max-w-[760px] px-6 pt-16">
        <Suspense fallback={null}>
          <LegalDoc params={props.params} />
        </Suspense>
      </main>
      <PublicFooter />
    </>
  );
}

async function LegalDoc({
  params,
}: {
  params: PageProps<"/legal/[doc]">["params"];
}) {
  const { doc } = await params;
  const page = DOCS[doc];
  if (!page) notFound();

  return (
    <>
      <div className="label text-mute">Updated {UPDATED}</div>
      <h1 className="font-serif-tight mt-5 text-[clamp(48px,7vw,88px)]">
        {page.title}
      </h1>
      <div className="mt-14 space-y-10">
        {page.sections.map(([heading, body], i) => (
          <section
            key={heading}
            className="grid gap-3 border-t border-ink/10 pt-6 sm:grid-cols-[40px_1fr]"
          >
            <span className="font-mono text-[11px] text-mute">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 className="text-[19px] font-medium">{heading}</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-ink/70">
                {body}
              </p>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
