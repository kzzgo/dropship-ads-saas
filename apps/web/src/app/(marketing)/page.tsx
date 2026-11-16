import { Suspense } from "react";
import type { Metadata } from "next";
import { Hero } from "@/components/marketing/hero";
import { IntelligenceDashboard } from "@/components/marketing/intelligence";
import { AdLibraryExplorer } from "@/components/marketing/ad-library";
import { CreateTestStudio } from "@/components/marketing/create-test";
import { FinalCta } from "@/components/marketing/final-cta";
import { FrameNav } from "@/components/marketing/frame-nav";
import { BRAND_NAME } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";

const TITLE = `${BRAND_NAME} — Know what works.`;
const DESCRIPTION = "Discover winning ads, track stores and test creatives.";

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

async function Landing() {
  const signedIn = await isSignedIn();
  return (
    <>
      <Hero signedIn={signedIn} />
      <IntelligenceDashboard signedIn={signedIn} />
      <AdLibraryExplorer signedIn={signedIn} />
      <CreateTestStudio signedIn={signedIn} />
      <FinalCta />
    </>
  );
}

export default function LandingPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="lp-screen">
            <div className="lp-fit">
              <div className="lp-stage">
                <FrameNav signedIn={false} variant="f1" primary />
              </div>
            </div>
          </div>
        }
      >
        <Landing />
      </Suspense>
    </main>
  );
}
