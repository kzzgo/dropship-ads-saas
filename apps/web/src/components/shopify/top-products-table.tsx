"use client";

import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  SortableTableHead,
} from "@/components/ui/table";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import type { ShopifyStats } from "@/types";

type Sort = { key: "quantity" | "revenue"; direction: "asc" | "desc" };

export function TopProductsTable({
  products,
  currency,
}: {
  products: ShopifyStats["topProducts"];
  currency: string;
}) {
  const [sort, setSort] = useState<Sort>({ key: "revenue", direction: "desc" });
  const total = useMemo(() => products.reduce((s, p) => s + p.revenue, 0), [products]);
  const rows = useMemo(() => {
    const dir = sort.direction === "asc" ? 1 : -1;
    return [...products].sort((a, b) => (a[sort.key] - b[sort.key]) * dir);
  }, [products, sort]);

  function onSort(key: string) {
    const k = key as Sort["key"];
    setSort((s) => (s.key === k ? { key: k, direction: s.direction === "desc" ? "asc" : "desc" } : { key: k, direction: "desc" }));
  }

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">#</TableHead>
            <TableHead>Producto</TableHead>
            <SortableTableHead label="Unidades" sortKey="quantity" currentSort={sort} onSort={onSort} className="text-right" />
            <SortableTableHead label="Ingresos" sortKey="revenue" currentSort={sort} onSort={onSort} className="text-right" />
            <TableHead className="w-48">% del total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                Sin ventas en este periodo
              </TableCell>
            </TableRow>
          ) : (
            rows.map((p, i) => {
              const pct = total > 0 ? (p.revenue / total) * 100 : 0;
              return (
                <TableRow key={p.productId}>
                  <TableCell className="tabular text-muted-foreground">{i + 1}</TableCell>
                  <TableCell className="max-w-64 text-sm font-medium"><span className="line-clamp-1">{p.title}</span></TableCell>
                  <TableCell className="text-right tabular">{formatNumber(p.quantity)}</TableCell>
                  <TableCell className="text-right font-medium tabular">{formatCurrency(p.revenue, currency)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, pct)}%` }} />
                      </div>
                      <span className="w-12 text-right text-xs tabular">{formatPercent(pct)}</span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
