import { Suspense } from "react";
import type { Metadata } from "next";
import { MarketingNav } from "@/components/marketing/nav";
import { Hero } from "@/components/marketing/hero";
import {
  Benefits,
  Faq,
  FinalCta,
  HowItWorks,
  MarketingFooter,
  Marquee,
  Pricing,
  Signals,
  WhatItDoes,
  WhyUs,
} from "@/components/marketing/sections";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";

const TITLE = `${BRAND_NAME} — ${BRAND_TAGLINE}`;
const DESCRIPTION = `${BRAND_NAME} — ${BRAND_TAGLINE} Spy de ads + Shopify + creatives con IA.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: BRAND_NAME,
    type: "website",
    locale: "es_ES",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

async function isSignedIn(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return Boolean(user);
  } catch {
    return false;
  }
}

async function NavWithSession() {
  return <MarketingNav signedIn={await isSignedIn()} />;
}

export default function LandingPage() {
  return (
    <>
      <Suspense fallback={<MarketingNav signedIn={false} />}>
        <NavWithSession />
      </Suspense>
      <main id="top">
        <Hero />
        <Marquee />
        <WhatItDoes />
        <Benefits />
        <HowItWorks />
        <WhyUs />
        <Signals />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <MarketingFooter />
    </>
  );
}
