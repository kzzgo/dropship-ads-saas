import { Info } from "lucide-react";
import type { Ad } from "@/types";
import { KpiCard } from "@/components/common/kpi-card";
import { ScoreBadge } from "@/components/ads/score-badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCompact, formatNumber } from "@/lib/format";

export function AdKpis({ ad }: { ad: Ad }) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <KpiCard
        variant="mini"
        label="Score"
        value={
          <span className="flex items-center gap-1.5">
            <ScoreBadge score={ad.score_total} />
            <span className="text-xs font-normal text-muted-foreground">de 100</span>
          </span>
        }
      />
      <KpiCard
        variant="mini"
        label={
          <>
            Alcance UE
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" aria-label="Qué es el alcance UE" className="rounded-sm">
                    <Info className="size-3.5" aria-hidden />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Alcance total en la UE declarado por Meta (DSA)</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </>
        }
        value={ad.eu_total_reach === null ? "—" : formatCompact(ad.eu_total_reach)}
      />
      <KpiCard variant="mini" label="Días activos" value={formatNumber(ad.days_active)} />
      <KpiCard variant="mini" label="Variantes" value={formatNumber(ad.variants_count)} />
    </div>
  );
}
