import { CreditCard } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";

export default function Page() {
  return (
    <EmptyState
      title="Billing"
      description="Planes y suscripción. Próximamente."
      icon={CreditCard}
    />
  );
}
