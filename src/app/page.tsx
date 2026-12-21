import { ClosingCta, Faq } from "@/components/landing/faq";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Marquee } from "@/components/landing/marquee";
import { Pricing } from "@/components/landing/pricing";
import { WhereItLives } from "@/components/landing/where-it-lives";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { env } from "@/lib/env";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Marquee />
        <HowItWorks />
        <WhereItLives />
        <Pricing feePercent={env.PLATFORM_FEE_PERCENT} />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
