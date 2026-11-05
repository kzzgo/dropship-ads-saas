import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";

export function PageHeader({
  title,
  count,
  description,
  actions,
  backHref,
  back,
}: {
  title: string;
  count?: number;
  description?: string;
  actions?: ReactNode;
  backHref?: string;
  /** Sustituye al botón de volver por defecto (p. ej. `router.back()`). */
  back?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {back ?? (backHref ? (
        <Button asChild variant="ghost" size="icon-sm">
          <Link href={backHref} aria-label="Volver">
            <ArrowLeft />
          </Link>
        </Button>
      ) : null)}
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
          {count !== undefined ? (
            <Badge variant="outline" size="md" className="tabular">
              {formatNumber(count)}
            </Badge>
          ) : null}
        </div>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="ml-auto flex gap-2">{actions}</div> : null}
    </div>
  );
}
