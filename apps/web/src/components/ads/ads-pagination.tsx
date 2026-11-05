import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";

export function AdsPagination({
  page,
  pageCount,
  total,
  params,
}: {
  page: number;
  pageCount: number;
  total: number;
  /** searchParams actuales (se conservan al paginar). */
  params: Record<string, string | string[] | undefined>;
}) {
  function href(target: number) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (k === "page" || v === undefined) continue;
      sp.set(k, Array.isArray(v) ? v.join(",") : v);
    }
    if (target > 1) sp.set("page", String(target));
    const qs = sp.toString();
    return qs ? `/ads?${qs}` : "/ads";
  }

  return (
    <nav aria-label="Paginación" className="mt-6 flex items-center justify-between">
      <p className="text-sm text-muted-foreground tabular">
        Página {page} de {pageCount} · {formatNumber(total)} anuncios
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href(page - 1)} scroll>
              <ChevronLeft /> Anterior
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            <ChevronLeft /> Anterior
          </Button>
        )}
        {page < pageCount ? (
          <Button asChild variant="outline" size="sm">
            <Link href={href(page + 1)} scroll>
              Siguiente <ChevronRight />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled>
            Siguiente <ChevronRight />
          </Button>
        )}
      </div>
    </nav>
  );
}
