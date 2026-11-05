import { Suspense } from "react";
import { AlertTriangle, ShoppingBag } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { getConnectedShop, getShopifyStats } from "@/lib/data/shopify";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { ShopifyStatsRange } from "@/types";

async function ShopifyContent({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range: rangeParam } = await searchParams;
  const range: ShopifyStatsRange = rangeParam === "30d" ? "30d" : "7d";
  const shop = await getConnectedShop();

  if (!shop) {
    return (
      <EmptyState
        title="Conecta tu tienda Shopify"
        description="Instala AdRadar en tu tienda para ver ventas, pedidos y productos más vendidos."
        icon={ShoppingBag}
        action={
          <form action="/api/shopify/install" method="get" className="flex gap-2">
            <input
              name="shop"
              required
              placeholder="mitienda.myshopify.com"
              aria-label="Dominio de la tienda"
              className="h-9 rounded-lg border bg-background px-3 text-sm"
            />
            <Button type="submit">Conectar con Shopify</Button>
          </form>
        }
      />
    );
  }

  const result = await getShopifyStats(shop, range);
  if (!result.ok) {
    const reauth = result.kind === "reauth" || result.kind === "not_found";
    return (
      <EmptyState
        variant="error"
        icon={AlertTriangle}
        title={reauth ? "Necesitamos que vuelvas a autorizar tu tienda" : "Shopify no responde ahora mismo"}
        description={reauth ? shop : "Inténtalo de nuevo en unos minutos."}
        action={
          reauth ? (
            <Button asChild>
              <a href={`/api/shopify/install?shop=${encodeURIComponent(shop)}`}>Reconectar</a>
            </Button>
          ) : undefined
        }
      />
    );
  }

  const { stats } = result;
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {shop} ·{" "}
        <a href="?range=7d" className={range === "7d" ? "font-medium text-foreground" : ""}>7 días</a>{" · "}
        <a href="?range=30d" className={range === "30d" ? "font-medium text-foreground" : ""}>30 días</a>
      </p>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div><dt className="text-xs text-muted-foreground">Ventas</dt><dd className="text-2xl font-semibold">{formatCurrency(stats.totalSales, stats.currency)}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Pedidos</dt><dd className="text-2xl font-semibold">{formatNumber(stats.orderCount)}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Ticket medio</dt><dd className="text-2xl font-semibold">{formatCurrency(stats.aov, stats.currency)}</dd></div>
      </dl>
      <ul className="text-sm">
        {stats.topProducts.map((p) => (
          <li key={p.productId}>{p.title} · {formatNumber(p.quantity)} uds · {formatCurrency(p.revenue, stats.currency)}</li>
        ))}
      </ul>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  return (
    <>
      <PageHeader title="Shopify" />
      <Suspense fallback={null}>
        <ShopifyContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
