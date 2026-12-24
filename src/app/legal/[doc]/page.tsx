import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { PublicFooter, PublicHeader } from "@/components/site/public-header";
import { SUPPORT_EMAIL as CONTACT } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo";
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
        "Creators connect their own payment gateway (such as Razorpay). Buyers pay the creator directly; Unlockzo does not collect, hold or take a commission on sales. The creator is the seller of record and is responsible for refunds, invoices and their own taxes. Creators pay Unlockzo a subscription for their plan, billed in advance each month or year; plans can be cancelled any time and stay active until the end of the paid period. Plan limits (paid drops, downloads, file size, storage) are shown on the pricing page.",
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
        "Card, UPI and bank details are handled by the payment gateway (Razorpay). We never see or store them. When a creator connects their gateway, we store their API key secret encrypted, only to create orders on their account.",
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
        "Refunds for drops",
        "You pay the creator directly, so refunds are issued by the creator from their payment account. If a drop's link is dead, the file isn't what the listing described, or you were charged twice, contact the creator, or write to us within 7 days and we'll follow up with them and can disable a drop that doesn't deliver.",
      ],
      [
        "Unlockzo plans",
        "Creators can cancel a plan any time; it stays active until the end of the period already paid for. Subscription payments are non-refundable except where required by law or when we charged you in error.",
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
  const page = DOCS[doc];
  if (!page) return { title: "Not found" };
  return pageMetadata({
    title: page.title,
    description: `${page.title} for Unlockzo — ${page.sections
      .map(([h]) => h.toLowerCase())
      .join(", ")}.`.slice(0, 160),
    path: `/legal/${doc}`,
  });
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
                {withEmailLinks(body)}
              </p>
            </div>
          </section>
        ))}
      </div>
      {doc === "contact" && (
        <section className="mt-20 border-t border-ink/10 pt-12">
          <h2 className="font-serif-tight text-[clamp(36px,5vw,52px)]">
            Write to <span className="italic text-ember">us.</span>
          </h2>
          <p className="mt-3 mb-10 max-w-[52ch] text-[16px] leading-relaxed text-ink/65">
            Fill this in and we&apos;ll open Gmail with your message ready to
            send — or email{" "}
            <a href={`mailto:${CONTACT}`} className="underline-draw text-ink">
              {CONTACT}
            </a>{" "}
            directly.
          </p>
          <ContactForm />
        </section>
      )}
    </>
  );
}

function withEmailLinks(text: string) {
  return text.split(CONTACT).flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a
            key={i}
            href={`mailto:${CONTACT}`}
            className="underline-draw text-ink"
          >
            {CONTACT}
          </a>,
          part,
        ],
  );
}
