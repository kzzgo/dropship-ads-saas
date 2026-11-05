"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/ui/multi-select";
import { SearchInput } from "@/components/ui/search-input";
import {
  SortableTableHead,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber } from "@/lib/format";

const BUTTON_VARIANTS = [
  "default",
  "lime",
  "inverse",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const;

const BADGE_VARIANTS = [
  "neutral",
  "outline",
  "success",
  "danger",
  "warning",
  "info",
  "brand",
  "inverse",
  "soon",
] as const;

const COUNTRIES = [
  { value: "es", label: "España" },
  { value: "fr", label: "Francia" },
  { value: "de", label: "Alemania" },
  { value: "it", label: "Italia" },
];

const ROWS = [
  { name: "Tienda A", ads: 1279, days: 112 },
  { name: "Tienda B", ads: 340, days: 45 },
  { name: "Tienda C", ads: 8120, days: 230 },
];

type Key = "name" | "ads" | "days";

export function DesignDemo() {
  const [countries, setCountries] = useState<string[]>(["es", "fr", "de"]);
  const [sort, setSort] = useState<{ key: Key; direction: "asc" | "desc" } | null>(null);

  const rows = [...ROWS].sort((a, b) => {
    if (!sort) return 0;
    const va = a[sort.key];
    const vb = b[sort.key];
    const cmp = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
    return sort.direction === "asc" ? cmp : -cmp;
  });

  function onSort(key: string) {
    setSort((s) =>
      s?.key === key
        ? { key: key as Key, direction: s.direction === "asc" ? "desc" : "asc" }
        : { key: key as Key, direction: "asc" },
    );
  }

  return (
    <>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Button</h2>
        <div className="flex flex-wrap items-center gap-2">
          {BUTTON_VARIANTS.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
          <Button loading>Cargando</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="xs">xs</Button>
          <Button size="sm">sm</Button>
          <Button size="default">default</Button>
          <Button size="lg">lg</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Badge</h2>
        <div className="flex flex-wrap items-center gap-2">
          {BADGE_VARIANTS.map((v) => (
            <Badge key={v} variant={v}>
              {v}
            </Badge>
          ))}
          <Badge variant="success" size="sm" dot>
            activo
          </Badge>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Tabs</h2>
        {(["underline", "pill", "segmented"] as const).map((v) => (
          <Tabs key={v} defaultValue="a">
            <TabsList variant={v}>
              <TabsTrigger value="a">{v === "segmented" ? "3M" : "Resumen"}</TabsTrigger>
              <TabsTrigger value="b">{v === "segmented" ? "6M" : "Anuncios"}</TabsTrigger>
              <TabsTrigger value="c">{v === "segmented" ? "TODO" : "Tráfico"}</TabsTrigger>
            </TabsList>
          </Tabs>
        ))}
      </section>

      <section className="max-w-sm space-y-3">
        <h2 className="text-lg font-semibold">Search y MultiSelect</h2>
        <SearchInput variant="filled" placeholder="Buscar anuncios…" />
        <MultiSelect
          options={COUNTRIES}
          value={countries}
          onChange={setCountries}
          placeholder="País"
          searchPlaceholder="Buscar país…"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Table</h2>
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <SortableTableHead label="Tienda" sortKey="name" currentSort={sort} onSort={onSort} />
                <SortableTableHead label="Anuncios" sortKey="ads" currentSort={sort} onSort={onSort} />
                <SortableTableHead label="Días activos" sortKey="days" currentSort={sort} onSort={onSort} />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.name}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell className="tabular">{formatNumber(r.ads)}</TableCell>
                  <TableCell className="tabular">{formatNumber(r.days)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  );
}
