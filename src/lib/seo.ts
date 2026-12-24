import { PLAN_ORDER, PLANS } from "@/lib/plans";
import { SUPPORT_EMAIL } from "@/lib/contact";

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL to the primary domain (https://unlockzo.in). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export const SITE_NAME = "Unlockzo";
export const SITE_TAGLINE =
  "Sell your notes, prompts and digital products with one link";
export const SITE_DESCRIPTION =
  "Unlockzo lets Indian creators sell digital products — AI prompts, DSA sheets, notes, code and templates — with one link. Buyers pay by UPI, money goes straight to your Razorpay, 0% commission.";

export const SITE_KEYWORDS = [
  "sell digital products online India",
  "sell notes online",
  "sell PDF online India",
  "sell ChatGPT prompts",
  "sell DSA sheet",
  "UPI payment link for creators",
  "Gumroad alternative India",
  "Topmate alternative",
  "Cosmofeed alternative",
  "creator monetization India",
  "how to earn money as an influencer",
  "link in bio store",
  "paid link for YouTube description",
  "0% commission creator platform",
];

export const SOCIAL_PROFILES: string[] = [];

export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/icon.svg"),
    email: SUPPORT_EMAIL,
    description: SITE_DESCRIPTION,
    areaServed: "IN",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      availableLanguage: ["English", "Hindi"],
    },
    ...(SOCIAL_PROFILES.length ? { sameAs: SOCIAL_PROFILES } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en-IN",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** The product itself, with every public plan as an Offer (prices in INR). */
export function softwareJsonLd() {
  return {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: SITE_DESCRIPTION,
    publisher: { "@id": ORGANIZATION_ID },
    offers: PLAN_ORDER.map((id) => PLANS[id]).map((p) => ({
      "@type": "Offer",
      name: `${p.name} plan`,
      price: (p.price.INR.month / 100).toFixed(2),
      priceCurrency: "INR",
      url: absoluteUrl("/pricing"),
      category: "subscription",
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(faq: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/**
 * Complete per-page metadata. Next.js replaces (not merges) nested objects like openGraph,
 * so every page gets the full set here — including its own canonical URL.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  keywords,
  absoluteTitle = false,
  image = "/opengraph-image",
  imageAlt,
  socialTitle,
  socialDescription,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  keywords?: string[];
  absoluteTitle?: boolean;
  /**
   * Share image URL (usually the route's own opengraph-image). Must be passed explicitly:
   * a page's openGraph replaces the inherited one and also wins over image files.
   */
  image?: string;
  imageAlt?: string;
  /** Hookier copy for WhatsApp/X/LinkedIn cards; the search title stays keyword-led. */
  socialTitle?: string;
  socialDescription?: string;
}) {
  const shareTitle = socialTitle ?? title;
  const shareDescription = socialDescription ?? description;
  const images = [
    {
      url: image,
      width: 1200,
      height: 630,
      alt: imageAlt ?? title,
      type: "image/png",
    },
  ];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      url: path,
      title: shareTitle,
      description: shareDescription,
      images,
    },
    twitter: {
      card: "summary_large_image" as const,
      title: shareTitle,
      description: shareDescription,
      images,
    },
  };
}
