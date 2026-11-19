import { Suspense } from "react";
import type { Metadata } from "next";
import { MarketingNav } from "@/components/marketing/nav";
import { Hero } from "@/components/marketing/hero";
import { Section } from "@/components/marketing/section";
import { IntelligenceDashboard } from "@/components/marketing/intelligence";
import { AdLibraryExplorer } from "@/components/marketing/ad-library";
import { CreateTestStudio } from "@/components/marketing/create-test";
import { FinalCta } from "@/components/marketing/final-cta";
import { LimeLink, TextLink } from "@/components/marketing/cta";
import { BRAND_NAME } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";

const TITLE = `${BRAND_NAME} — Find what sells. Make it yours.`;
const DESCRIPTION = "Discover winning ads, track stores and launch creative tests.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: BRAND_NAME, type: "website", locale: "en_US" },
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
      <main>
        <Hero />
        <Section
          id="intelligence"
          label="Intelligence"
          lines={["Your market.", "In focus."]}
          body={<>Track your store&apos;s performance,<br />monitor competitors and spot trends<br />before they peak.</>}
          link={<TextLink href="/login">Explore intelligence</TextLink>}
        >
          <IntelligenceDashboard />
        </Section>
        <Section
          id="ad-library"
          label="Ad Library"
          lines={["See what’s", "already working."]}
          body={<>Browse thousands of winning ads — static<br />and video — and filter by performance,<br />format or industry.</>}
          link={<TextLink href="/login">Explore ad library</TextLink>}
        >
          <AdLibraryExplorer />
        </Section>
        <Section
          id="create-test"
          label="Create & Test"
          lines={["From insight", "to iteration."]}
          body={<>Generate ad variations, test new concepts<br />and find what performs best — faster.</>}
          link={<div className="mt-8"><LimeLink href="/login" className="md:h-12 md:text-[0.9375rem] !rounded-md">Start catching winners</LimeLink></div>}
        >
          <CreateTestStudio />
        </Section>
        <FinalCta />
      </main>
    </>
  );
}
