import { Bookmark } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";

export default function Page() {
  return (
    <EmptyState
      title="Colecciones"
      description="Guarda ads ganadores en colecciones. Próximamente."
      icon={Bookmark}
    />
  );
}
