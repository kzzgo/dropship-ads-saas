import { Lock } from "lucide-react";
import { KpiCard } from "@/components/common/kpi-card";
import { Badge } from "@/components/ui/badge";

export function RoasLockedCard() {
  return (
    <KpiCard label="ROAS">
      <span aria-hidden className="blur-sm select-none text-3xl font-semibold tracking-tight">
        3,2x
      </span>
      <div className="absolute inset-0 grid place-items-center bg-background/70">
        <div className="flex flex-col items-center gap-1">
          <Lock className="size-4 text-muted-foreground" aria-hidden />
          <Badge variant="soon" size="sm">Fase 2</Badge>
          <p className="text-xs text-muted-foreground">Conecta Meta Ads para ver tu ROAS</p>
        </div>
      </div>
    </KpiCard>
  );
}
