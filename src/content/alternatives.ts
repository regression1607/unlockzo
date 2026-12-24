/**
 * Comparison pages (/alternatives/<slug>). Facts about other platforms come from their own
 * pricing/help pages, checked on CHECKED_ON — keep the source URLs and re-check before editing.
 */
export const CHECKED_ON = "24 December 2026";

export type Competitor = {
  slug: string;
  name: string;
  /** Search phrases this page targets. */
  keywords: string[];
  title: string;
  description: string;
  /** One-line summary shown on cards. */
  summary: string;
  knownFor: string;
  fees: string;
  subscription: string;
  payouts: string;
  upi: string;
  /** Honest reasons someone might still pick them. */
  chooseThemIf: string[];
  /** Where Unlockzo is different — verified facts only. */
  whyUnlockzo: string[];
  sources: { label: string; url: string }[];
};

export const UNLOCKZO_ROW = {
  fees: "0% commission on every plan (Razorpay's own gateway fee applies)",
  subscription: "Free, then ₹59 / ₹199 / ₹599 a month",
  payouts: "Straight to your bank through your own Razorpay account",
  upi: "Yes — UPI, cards, netbanking and wallets",
};

export const COMPETITORS: Competitor[] = [
  {
    slug: "gumroad",
    name: "Gumroad",
    keywords: [
      "gumroad alternative india",
      "gumroad fees india",
      "gumroad upi",
    ],
    title: "Gumroad Alternative for India — Unlockzo vs Gumroad",
    description:
      "Looking for a Gumroad alternative in India? Compare fees, UPI and payouts: Gumroad takes 10% + $0.50 per sale; Unlockzo takes 0% and pays you via your own Razorpay.",
    summary: "10% + $0.50 per direct sale, paid out from a Gumroad balance.",
    knownFor:
      "Digital downloads, memberships and a global discovery marketplace.",
    fees: "10% + $0.50 on direct sales; 30% on new customers from Gumroad Discover",
    subscription: "No monthly fee",
    payouts:
      "From your Gumroad balance; its help centre says new India-based accounts can't set up bank payouts and must use PayPal",
    upi: "Available for some buyers, depending on location",
    chooseThemIf: [
      "You mostly sell to buyers outside India and want Gumroad's global marketplace (Discover).",
      "You'd rather pay per sale than any monthly plan, even at a higher cut.",
      "You need memberships or license keys for software today.",
    ],
    whyUnlockzo: [
      "0% commission: on a ₹499 sale you keep ₹499 minus Razorpay's gateway fee — no 10% + $0.50.",
      "Money settles to your Indian bank on Razorpay's schedule, not via a platform balance or PayPal.",
      "Built for Indian buyers first: UPI checkout, prices in ₹, no buyer account needed.",
    ],
    sources: [
      { label: "Gumroad pricing", url: "https://gumroad.com/pricing" },
      {
        label: "Gumroad fees",
        url: "https://gumroad.com/help/article/66-gumroads-fees",
      },
      {
        label: "Gumroad payouts",
        url: "https://gumroad.com/help/article/13-getting-paid",
      },
    ],
  },
  {
    slug: "topmate",
    name: "Topmate",
    keywords: [
      "topmate alternative",
      "topmate alternative india",
      "topmate commission",
    ],
    title: "Topmate Alternative — Unlockzo vs Topmate for Digital Products",
    description:
      "Topmate alternative for selling notes, prompts and PDFs. Topmate takes 10% (20% on marketplace buyers); Unlockzo takes 0% with UPI straight to your Razorpay.",
    summary: "10% on your own sales, 20% on marketplace customers.",
    knownFor: "Expert profiles: paid 1:1 calls, webinars and digital products.",
    fees: "10% on sales from your own link; 20% on new marketplace customers; INR processing from 2%",
    subscription: "No monthly fee",
    payouts: "To your bank (schedule not published on the fees page)",
    upi: "Yes",
    chooseThemIf: [
      "Your main product is paid 1:1 calls or mentorship sessions with calendar booking.",
      "You want Topmate's marketplace to send you new customers.",
    ],
    whyUnlockzo: [
      "For files and links you sell again and again, 0% commission beats a 10–20% cut as you grow.",
      "Buyers pay into your own Razorpay — Unlockzo never holds your money.",
      "One clean link per product (unlockzo.in/you/product) made for YouTube descriptions and bios.",
    ],
    sources: [{ label: "Topmate fees", url: "https://topmate.io/fees" }],
  },
  {
    slug: "superprofile",
    name: "SuperProfile",
    keywords: [
      "superprofile alternative",
      "superprofile pricing india",
      "cosmofeed alternative",
    ],
    title: "SuperProfile Alternative — Unlockzo vs SuperProfile (India)",
    description:
      "SuperProfile alternative for Indian creators: SuperProfile India plans cost ₹499–₹1,999/month plus a 5% fee. Unlockzo starts free, then ₹59/month, with 0% commission.",
    summary: "₹499–₹1,999 a month plus a 5% platform fee in India.",
    knownFor:
      "Creator storefront with Instagram automation, courses and coaching.",
    fees: "5% platform fee + GST on the fee (India plans)",
    subscription:
      "Free plan is drafts-only for products; Basic ₹499/month, Grow ₹1,999/month",
    payouts: "To your connected bank account (T+1, per its India homepage)",
    upi: "Not stated on the pricing page",
    chooseThemIf: [
      "You want Instagram DM automation and course hosting in the same tool.",
      "You sell enough that their bundle of features is worth ₹499+ a month.",
    ],
    whyUnlockzo: [
      "You can sell for free: two paid drops on the Free plan, no card needed.",
      "Paid plans start at ₹59 a month and never take a percentage of sales.",
      "Payments go to your own Razorpay — you see every rupee there.",
    ],
    sources: [
      {
        label: "SuperProfile India pricing",
        url: "https://superprofile.bio/in/pricing",
      },
      { label: "SuperProfile India", url: "https://superprofile.bio/in" },
    ],
  },
  {
    slug: "instamojo",
    name: "Instamojo",
    keywords: [
      "instamojo alternative",
      "instamojo digital product fees",
      "instamojo alternative for creators",
    ],
    title: "Instamojo Alternative for Digital Products — Unlockzo vs Instamojo",
    description:
      "Selling digital products on Instamojo costs 5–10% + ₹3 per sale. Unlockzo is a 0% commission alternative for creators: UPI checkout and your own Razorpay.",
    summary: "5–10% + ₹3 per digital-product sale, plus GST.",
    knownFor: "Indian online stores, payment links and D2C commerce.",
    fees: "Digital products: 10% + ₹3 (Lite, Starter) or 5% + ₹3 (Growth); GST extra",
    subscription:
      "Lite ₹0/year, Starter ₹6,999/year, Growth ₹14,999/year or ₹2,999/month",
    payouts: "Through Instamojo (schedule not stated on the pricing page)",
    upi: "Yes",
    chooseThemIf: [
      "You run a full online store with physical products, shipping and inventory.",
      "You want a general-purpose storefront website rather than creator links.",
    ],
    whyUnlockzo: [
      "Made for creators selling files and links, not a general store builder.",
      "No per-sale fee at all — a flat monthly plan from ₹0.",
      "Built-in delivery: private access link for each buyer, expiring download links for files.",
    ],
    sources: [
      { label: "Instamojo pricing", url: "https://www.instamojo.com/pricing/" },
    ],
  },
  {
    slug: "graphy",
    name: "Graphy",
    keywords: [
      "graphy alternative",
      "graphy pricing",
      "graphy alternative india",
    ],
    title: "Graphy Alternative for Creators — Unlockzo vs Graphy",
    description:
      "Graphy plans start at ₹24,999/year plus a 5–10% fee. If you sell notes, sheets or prompts rather than full courses, Unlockzo starts free with 0% commission.",
    summary: "From ₹24,999 a year plus 5–10% per transaction.",
    knownFor:
      "Course businesses: branded apps, live classes and learning tools.",
    fees: "10% (Launch), 7.5% (Grow) or 5% (Rise); ₹10 minimum per transaction",
    subscription: "Launch ₹24,999/year, Grow ₹49,999/year, Rise ₹99,999/year",
    payouts: "Via Stripe or your preferred gateway",
    upi: "Depends on the gateway you connect",
    chooseThemIf: [
      "You run a full course business that needs video hosting, quizzes and a branded app.",
      "You want live classes and student management in one place.",
    ],
    whyUnlockzo: [
      "Start free instead of a ₹24,999 yearly commitment.",
      "0% commission, so a ₹99 sheet doesn't lose a ₹10 minimum fee.",
      "Ideal for single products — notes, sheets, prompts, code — sold from one link.",
    ],
    sources: [{ label: "Graphy pricing", url: "https://graphy.com/pricing/" }],
  },
  {
    slug: "payhip",
    name: "Payhip",
    keywords: [
      "payhip alternative india",
      "payhip razorpay",
      "payhip alternative",
    ],
    title: "Payhip Alternative for India — Unlockzo vs Payhip",
    description:
      "Payhip supports Razorpay too, with plans from $0 + 5% to $99/month. Compare it with Unlockzo: ₹-priced plans from free, 0% commission, made for Indian creators.",
    summary: "$0 + 5%, $29 + 2% or $99 a month + 0%.",
    knownFor: "Digital-download storefronts, courses and memberships.",
    fees: "5% (Free), 2% (Plus) or 0% (Pro); processor fees separate",
    subscription: "Free $0, Plus $29/month, Pro $99/month",
    payouts:
      "Indian sellers can connect their own Razorpay; Payhip bills its fee monthly",
    upi: "Yes, through Razorpay",
    chooseThemIf: [
      "You want a full storefront with courses, memberships and coupons today.",
      "You sell a lot internationally in dollars.",
    ],
    whyUnlockzo: [
      "0% commission from ₹59 a month, versus 0% only on Payhip's $99/month plan.",
      "Prices and plans in rupees, made for UPI buyers and YouTube/Instagram links.",
      "Buyers don't need an account — email, pay, unlock.",
    ],
    sources: [
      { label: "Payhip pricing", url: "https://payhip.com/pricing" },
      {
        label: "Payhip + Razorpay",
        url: "https://help.payhip.com/article/368-connect-your-razorpay-account",
      },
    ],
  },
  {
    slug: "stan-store",
    name: "Stan Store",
    keywords: [
      "stan store alternative india",
      "stan store pricing",
      "stan store india",
    ],
    title: "Stan Store Alternative for India — Unlockzo vs Stan",
    description:
      "Stan Store costs $29–$299/month and pays out via Stripe, which isn't available to Indian creators. Unlockzo is a link-in-bio store for India with UPI and 0% commission.",
    summary: "$29–$299 a month; Stripe payouts not available in India.",
    knownFor: "Link-in-bio creator store for downloads, bookings and courses.",
    fees: "0% Stan transaction fee; Stripe/PayPal fees separate",
    subscription: "Creator $29/month, Pro $99/month, Max $299/month",
    payouts:
      "Via Stripe; India isn't on Stan's Stripe Custom country list (PayPal may be an option)",
    upi: "Not stated",
    chooseThemIf: [
      "You're based in a Stripe-supported country and sell mainly to US buyers.",
      "You want bookings, courses and email marketing in one link-in-bio tool.",
    ],
    whyUnlockzo: [
      "Works for Indian creators today: Razorpay payouts straight to your bank.",
      "UPI checkout for Indian buyers, priced in rupees.",
      "Starts free; paid plans from ₹59 a month instead of $29.",
    ],
    sources: [
      {
        label: "Stan plans",
        url: "https://help.stan.store/article/31-creator-vs-creator-pro",
      },
      {
        label: "Stan fees",
        url: "https://help.stan.store/article/83-stan-stripes-transaction-fees",
      },
      {
        label: "Stripe Custom countries",
        url: "https://help.stan.store/article/217-countries-available-for-stripe-custom-accounts",
      },
    ],
  },
  {
    slug: "lemon-squeezy",
    name: "Lemon Squeezy",
    keywords: ["lemon squeezy alternative india", "lemon squeezy fees"],
    title: "Lemon Squeezy Alternative for India — Unlockzo vs Lemon Squeezy",
    description:
      "Lemon Squeezy charges 5% + $0.50 per sale with payouts twice a month. Unlockzo is a 0% commission option for Indian creators, with UPI and payouts via your own Razorpay.",
    summary: "5% + $0.50 per sale; payouts twice a month.",
    knownFor: "Merchant-of-record checkout for software and digital products.",
    fees: "5% + $0.50; +1.5% international, +1.5% PayPal, +0.5% subscriptions",
    subscription: "No monthly fee",
    payouts: "Twice monthly after a hold; payout fees can apply",
    upi: "Not stated",
    chooseThemIf: [
      "You sell software or SaaS globally and want them to handle VAT/sales tax as merchant of record.",
      "You need license keys and subscription billing for apps.",
    ],
    whyUnlockzo: [
      "0% commission and money in your own Razorpay — no hold, no payout fee.",
      "UPI-first checkout for Indian audiences.",
      "Made for creators' one-off products shared under videos and in bios.",
    ],
    sources: [
      {
        label: "Lemon Squeezy pricing",
        url: "https://www.lemonsqueezy.com/pricing",
      },
      {
        label: "Lemon Squeezy fees",
        url: "https://docs.lemonsqueezy.com/help/getting-started/fees",
      },
      {
        label: "Lemon Squeezy payouts",
        url: "https://docs.lemonsqueezy.com/help/getting-started/getting-paid",
      },
    ],
  },
  {
    slug: "linktree",
    name: "Linktree",
    keywords: [
      "linktree alternative india",
      "sell digital products linktree",
      "link in bio store india",
    ],
    title: "Linktree Alternative to Sell in India — Unlockzo vs Linktree",
    description:
      "Linktree's selling feature pays out via Stripe and India isn't an eligible seller country. Unlockzo gives Indian creators a link-in-bio store with UPI and 0% commission.",
    summary: "Selling via Stripe; India not an eligible seller country.",
    knownFor:
      "Link-in-bio pages with digital products, bookings and audience tools.",
    fees: "0% Linktree fee for new Pro/Premium customers (from October 2026); Stripe 2.9% + $0.30",
    subscription: "Selling requires Pro or Premium",
    payouts:
      "Via Stripe to your bank — India isn't listed as an eligible seller country",
    upi: "Not stated",
    chooseThemIf: [
      "You only need a page of links, not a way to get paid in India.",
      "You're based in a Stripe-supported country.",
    ],
    whyUnlockzo: [
      "Your Unlockzo card is a link-in-bio page that can actually take UPI payments in India.",
      "Each product gets its own short link and checkout.",
      "0% commission, free to start.",
    ],
    sources: [
      {
        label: "Linktree fees",
        url: "https://linktr.ee/help/articles/11410206-about-transaction-processing-fees",
      },
      {
        label: "Linktree seller eligibility",
        url: "https://linktr.ee/help/articles/11126119-earn-feature-requirements-limits",
      },
    ],
  },
];

export const getCompetitor = (slug: string) =>
  COMPETITORS.find((c) => c.slug === slug);
