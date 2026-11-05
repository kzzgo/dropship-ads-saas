import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { AccountSummary } from "@/lib/data/account";
import { formatNumber } from "@/lib/format";

const PLAN_LABEL: Record<AccountSummary["plan"], string> = {
  free: "Plan Free",
  starter: "Plan Starter",
  pro: "Plan Pro",
};

export function PlanUsageCard({ account }: { account: AccountSummary }) {
  const { searchesToday, searchesLimit } = account.usage;
  const pct = searchesLimit > 0 ? Math.min(100, (searchesToday / searchesLimit) * 100) : 0;
  return (
    <div className="space-y-2 rounded-xl bg-sidebar-accent p-3">
      <p className="text-sm font-semibold text-sidebar-foreground">
        {PLAN_LABEL[account.plan]}
      </p>
      <Progress
        value={pct}
        aria-label="Búsquedas usadas hoy"
        className="h-1.5 bg-white/10"
        indicatorClassName="bg-foreground"
      />
      <p className="text-2xs text-sidebar-muted-foreground tabular">
        {formatNumber(searchesToday)}/{formatNumber(searchesLimit)} búsquedas hoy
      </p>
      <Button asChild variant="action" size="xs" className="w-full">
        <Link href="/billing">Mejorar plan</Link>
      </Button>
    </div>
  );
}
