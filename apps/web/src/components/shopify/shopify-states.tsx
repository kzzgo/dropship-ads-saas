"use client";

import { AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/layout/empty-state";
import { KpiCard } from "@/components/common/kpi-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/amicro/skeleton";

export function ReauthBanner({ shop }: { shop: string }) {
  return (
    <div className="space-y-4">
      <div className="flex gap-3 rounded-xl border bg-warning-subtle p-4">
        <AlertTriangle className="size-5 shrink-0 text-warning" aria-hidden />
        <div className="flex-1">
          <p className="text-sm font-medium">Necesitamos que vuelvas a autorizar tu tienda</p>
          <p className="text-xs text-muted-foreground">{shop}</p>
        </div>
        <Button size="sm" asChild>
          <a href={`/api/shopify/install?shop=${encodeURIComponent(shop)}`}>Reconectar</a>
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <KpiCard key={i} label="" loading className="h-[104px]" />
        ))}
      </div>
    </div>
  );
}

export function ShopifyError() {
  const router = useRouter();
  return (
    <EmptyState
      variant="error"
      icon={AlertTriangle}
      title="Shopify no responde ahora mismo"
      description="Inténtalo de nuevo en unos minutos."
      action={<Button onClick={() => router.refresh()}>Reintentar</Button>}
    />
  );
}

export function ShopifySkeleton() {
  return (
    <div className="space-y-6" aria-busy>
      <Skeleton className="h-8 w-72" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[104px] rounded-xl" />
        ))}
      </div>
      <div className="space-y-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
