import { Suspense } from "react";
import { ConnectShopifyCard } from "@/components/shopify/connect-shopify-card";
import { RangeTabs } from "@/components/shopify/range-tabs";
import { RoasLockedCard } from "@/components/shopify/roas-locked-card";
import { ReauthBanner, ShopifyError, ShopifySkeleton } from "@/components/shopify/shopify-states";
import { StoreHeader } from "@/components/shopify/store-header";
import { TopProductsTable } from "@/components/shopify/top-products-table";
import { KpiCard } from "@/components/common/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { getConnectedShop, getShopifyStats } from "@/lib/data/shopify";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { ShopifyStatsRange } from "@/types";

async function ShopifyContent({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range: rangeParam } = await searchParams;
  const range: ShopifyStatsRange = rangeParam === "30d" ? "30d" : "7d";
  const shop = await getConnectedShop();
  if (!shop) return <ConnectShopifyCard />;

  const result = await getShopifyStats(shop, range);
  if (!result.ok) {
    if (result.kind === "not_found") return <ConnectShopifyCard />;
    if (result.kind === "reauth") return <ReauthBanner shop={shop} />;
    return <ShopifyError />;
  }

  const { stats } = result;
  const updated = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" }).format(new Date());
  return (
    <div className="space-y-6">
      <StoreHeader shop={shop}>
        <RangeTabs value={range} />
      </StoreHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Ventas" value={formatCurrency(stats.totalSales, stats.currency)} />
        <KpiCard label="Pedidos" value={formatNumber(stats.orderCount)} />
        <KpiCard label="Ticket medio (AOV)" value={formatCurrency(stats.aov, stats.currency)} />
        <RoasLockedCard />
      </div>
      <TopProductsTable products={stats.topProducts} currency={stats.currency} />
      <p className="text-xs text-muted-foreground">
        Datos de Shopify Admin API · actualizados {updated}
      </p>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  return (
    <>
      <PageHeader title="Shopify" />
      <Suspense fallback={<ShopifySkeleton />}>
        <ShopifyContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
