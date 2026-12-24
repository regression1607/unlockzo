import type { Metadata } from "next";
import { ClosingCta, Faq, FAQ } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Marquee } from "@/components/landing/marquee";
import { Pricing } from "@/components/landing/pricing";
import { WhereItLives } from "@/components/landing/where-it-lives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { JsonLd } from "@/components/seo/json-ld";
import {
  pageMetadata,
  SITE_DESCRIPTION,
  faqJsonLd,
  organizationJsonLd,
  softwareJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Unlockzo — Sell Notes, Prompts & Digital Products in India",
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <>
      <SiteHeader />
      <JsonLd
        data={[
          organizationJsonLd(),
          websiteJsonLd(),
          softwareJsonLd(),
          faqJsonLd(FAQ),
        ]}
      />
      <main>
        <Hero />
        <Marquee />
        <HowItWorks />
        <WhereItLives />
        <Pricing />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
