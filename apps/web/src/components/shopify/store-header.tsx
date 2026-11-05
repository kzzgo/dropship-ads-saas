import type { ReactNode } from "react";
import { PlatformBadge } from "@/components/ads/platform-badge";
import { Badge } from "@/components/ui/badge";

export function StoreHeader({ shop, children }: { shop: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <PlatformBadge platform="shopify" size="sm" />
      <span className="text-sm font-medium">{shop}</span>
      <Badge variant="success" dot>Conectada</Badge>
      <div className="ml-auto">{children}</div>
    </div>
  );
}
