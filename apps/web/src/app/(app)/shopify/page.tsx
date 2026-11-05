import { ShoppingBag } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";

export default function Page() {
  return (
    <EmptyState
      title="Shopify"
      description="Dashboard ROAS y métricas de tienda. Próximamente."
      icon={ShoppingBag}
    />
  );
}
