import { Suspense } from "react";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { getShopRows } from "@/lib/data/shopify";
import { resolveShopifyStepState } from "@/lib/onboarding/shopify-step";

async function Content({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; shopify_error?: string }>;
}) {
  const { step, shopify_error } = await searchParams;
  const rows = await getShopRows();
  const shopifyState = resolveShopifyStepState({ rows, errorCode: shopify_error });
  return <OnboardingFlow initialStep={step === "shopify" ? 1 : 0} shopifyState={shopifyState} />;
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; shopify_error?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
