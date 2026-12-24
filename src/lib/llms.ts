import { CHECKED_ON, COMPETITORS, UNLOCKZO_ROW } from "@/content/alternatives";
import { POSTS } from "@/content/blog";
import { SUPPORT_EMAIL } from "@/lib/contact";
import { bytes, limitLabel, PLAN_ORDER, PLANS } from "@/lib/plans";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

function plansSection() {
  const rows = PLAN_ORDER.map((id) => {
    const p = PLANS[id];
    return `- **${p.name}** — ${rupees(p.price.INR.month)}/month${
      p.price.INR.year ? ` or ${rupees(p.price.INR.year)}/year` : ""
    }: ${limitLabel(p.paidDrops)} paid drops, ${p.downloads.toLocaleString("en-IN")} downloads/month, ${
      p.maxFileBytes
        ? `files up to ${bytes(p.maxFileBytes)}, ${bytes(p.storageBytes)} storage`
        : "links only"
    }.`;
  });
  return [
    "## Plans (0% commission on every plan)",
    "",
    ...rows,
    "- **Custom** — for academies, agencies and large channels; request via the form on the pricing page.",
    "",
    "Buyers pay through the creator's own Razorpay account; Razorpay's standard gateway fee applies. Free drops are unlimited. A paid drop can be priced from ₹10 to ₹49,999.",
  ].join("\n");
}

/** /llms.txt — a short, link-rich map of the site for LLMs (https://llmstxt.org). */
export function llmsTxt() {
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    'Unlockzo (unlockzo.in) is an Indian creator-commerce platform. A creator signs in with Google, gets a public creator card at unlockzo.in/<handle>, and adds "drops" — paid or free digital products such as AI prompt packs, DSA and interview-prep sheets, study notes, code and starter kits, templates, eBooks and Notion or Sheets trackers. A drop is either a link (Google Drive, Notion, GitHub…) revealed only after payment, or an uploaded file delivered through a download link that expires within minutes. Every drop has a short link (unlockzo.in/<handle>/<drop>) for YouTube descriptions, Instagram bios, LinkedIn posts and Telegram.',
    "",
    "Buyers need no account: they enter an email, pay with UPI, cards, netbanking or wallets, and get a private access link instantly and by email. Money goes straight to the creator's bank through the creator's own Razorpay account — Unlockzo never holds funds and takes 0% commission.",
    "",
    plansSection(),
    "",
    "## Key pages",
    "",
    `- [Home](${absoluteUrl("/")}): what Unlockzo is and how it works`,
    `- [Pricing](${absoluteUrl("/pricing")}): plans, limits and Custom plan requests`,
    `- [Blog](${absoluteUrl("/blog")}): guides on creator income, selling digital products, UPI and tax in India`,
    `- [Alternatives](${absoluteUrl("/alternatives")}): comparisons with other creator platforms`,
    `- [Contact](${absoluteUrl("/legal/contact")}): support, reporting a drop, grievance officer (${SUPPORT_EMAIL})`,
    `- [Terms](${absoluteUrl("/legal/terms")}), [Privacy](${absoluteUrl("/legal/privacy")}), [Refunds](${absoluteUrl("/legal/refunds")})`,
    "",
    "## Guides",
    "",
    ...POSTS.map(
      (p) =>
        `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.description}`,
    ),
    "",
    "## Comparisons",
    "",
    ...COMPETITORS.map(
      (c) =>
        `- [Unlockzo vs ${c.name}](${absoluteUrl(`/alternatives/${c.slug}`)}): ${c.summary}`,
    ),
    "",
    "## Optional",
    "",
    `- [Full text of every guide and comparison](${absoluteUrl("/llms-full.txt")})`,
    "",
  ].join("\n");
}

/** /llms-full.txt — the same, plus the complete text of every guide and comparison. */
export function llmsFullTxt() {
  const guides = POSTS.map((p) =>
    [
      `# ${p.title}`,
      "",
      `URL: ${absoluteUrl(`/blog/${p.slug}`)}`,
      `Published: ${p.date}${p.updated ? ` · Updated: ${p.updated}` : ""} · Category: ${p.category}`,
      "",
      `> ${p.description}`,
      "",
      p.body.trim(),
      "",
      "## FAQ",
      "",
      ...p.faq.flatMap((f) => [`**${f.q}**`, "", f.a, ""]),
    ].join("\n"),
  );
  const comparisons = COMPETITORS.map((c) =>
    [
      `# Unlockzo vs ${c.name}`,
      "",
      `URL: ${absoluteUrl(`/alternatives/${c.slug}`)} · ${c.name} facts checked ${CHECKED_ON}`,
      "",
      `- Fee on each sale — Unlockzo: ${UNLOCKZO_ROW.fees}; ${c.name}: ${c.fees}`,
      `- Monthly price — Unlockzo: ${UNLOCKZO_ROW.subscription}; ${c.name}: ${c.subscription}`,
      `- Payouts — Unlockzo: ${UNLOCKZO_ROW.payouts}; ${c.name}: ${c.payouts}`,
      `- UPI — Unlockzo: ${UNLOCKZO_ROW.upi}; ${c.name}: ${c.upi}`,
      `- ${c.name} is best known for: ${c.knownFor}`,
      "",
      `Choose ${c.name} if: ${c.chooseThemIf.join(" ")}`,
      "",
      `Why Unlockzo: ${c.whyUnlockzo.join(" ")}`,
      "",
      `Sources: ${c.sources.map((s) => s.url).join(", ")}`,
    ].join("\n"),
  );
  return [llmsTxt(), "---", "", ...guides, "---", "", ...comparisons].join(
    "\n\n",
  );
}
