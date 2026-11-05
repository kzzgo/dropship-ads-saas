import { Package } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";

export default function Page() {
  return (
    <EmptyState
      title="Productos"
      description="Catálogo de productos detectados en ads. Próximamente."
      icon={Package}
    />
  );
}
