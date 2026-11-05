import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";

export default function Page() {
  return (
    <EmptyState
      title="Generador IA"
      description="Presets e historial de creatividades. Próximamente."
      icon={Sparkles}
    />
  );
}
