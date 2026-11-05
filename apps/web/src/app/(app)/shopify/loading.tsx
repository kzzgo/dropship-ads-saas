import { PageHeader } from "@/components/layout/page-header";
import { ShopifySkeleton } from "@/components/shopify/shopify-states";

export default function Loading() {
  return (
    <>
      <PageHeader title="Shopify" />
      <ShopifySkeleton />
    </>
  );
}
