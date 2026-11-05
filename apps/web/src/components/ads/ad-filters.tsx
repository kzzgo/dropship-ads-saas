"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  COUNTRY_LABELS,
  CTA_LABELS,
  FORMAT_LABELS,
  NICHE_LABELS,
  PLATFORM_LABELS,
} from "@/lib/labels";
import type {
  AdCta,
  AdFormat,
  AdSort,
  CountryCode,
  Niche,
  Platform,
} from "@/types";
import { Separator } from "@/components/ui/separator";

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-xs font-medium text-muted-foreground">{children}</div>
  );
}

export function AdFiltersPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const daysMin = Number(searchParams.get("daysMin") ?? 0);
  const daysMax = Number(searchParams.get("daysMax") ?? 90);
  const [range, setRange] = useState<[number, number]>([daysMin, daysMax]);

  useEffect(() => {
    setRange([daysMin, daysMax]);
  }, [daysMin, daysMax]);

  function setParam(key: string, value?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") params.delete(key);
    else params.set(key, value);
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function setMany(entries: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(entries).forEach(([k, v]) => {
      if (!v || v === "all") params.delete(k);
      else params.set(k, v);
    });
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function clearAll() {
    startTransition(() => router.push(pathname));
  }

  return (
    <div className={`space-y-4 ${pending ? "opacity-70" : ""}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Filtros</h2>
        <Button variant="ghost" size="sm" onClick={clearAll}>
          Limpiar
        </Button>
      </div>

      <div className="space-y-2">
        <FieldLabel>Texto</FieldLabel>
        <Input
          key={searchParams.get("q") ?? "q"}
          defaultValue={searchParams.get("q") ?? ""}
          placeholder="Headline, copy, página…"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setParam("q", (e.target as HTMLInputElement).value);
            }
          }}
        />
      </div>

      <div className="space-y-2">
        <FieldLabel>País</FieldLabel>
        <Select
          value={searchParams.get("country") ?? "all"}
          onValueChange={(v) => setParam("country", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(Object.keys(COUNTRY_LABELS) as CountryCode[]).map((c) => (
              <SelectItem key={c} value={c}>
                {COUNTRY_LABELS[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <FieldLabel>Plataforma</FieldLabel>
        <Select
          value={searchParams.get("platform") ?? "all"}
          onValueChange={(v) => setParam("platform", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
              <SelectItem key={p} value={p}>
                {PLATFORM_LABELS[p]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <FieldLabel>Formato</FieldLabel>
        <Select
          value={searchParams.get("format") ?? "all"}
          onValueChange={(v) => setParam("format", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(Object.keys(FORMAT_LABELS) as AdFormat[]).map((f) => (
              <SelectItem key={f} value={f}>
                {FORMAT_LABELS[f]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <FieldLabel>Nicho</FieldLabel>
        <Select
          value={searchParams.get("niche") ?? "all"}
          onValueChange={(v) => setParam("niche", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(Object.keys(NICHE_LABELS) as Niche[]).map((n) => (
              <SelectItem key={n} value={n}>
                {NICHE_LABELS[n]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <FieldLabel>CTA</FieldLabel>
        <Select
          value={searchParams.get("cta") ?? "all"}
          onValueChange={(v) => setParam("cta", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {(Object.keys(CTA_LABELS) as AdCta[]).map((c) => (
              <SelectItem key={c} value={c}>
                {CTA_LABELS[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <FieldLabel>
          Días activos: {range[0]} – {range[1]}
        </FieldLabel>
        <Slider
          min={0}
          max={90}
          step={1}
          value={range}
          onValueChange={(v) => setRange([v[0] ?? 0, v[1] ?? 90])}
          onValueCommit={(v) =>
            setMany({
              daysMin: String(v[0] ?? 0),
              daysMax: String(v[1] ?? 90),
            })
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-2">
          <FieldLabel>Desde</FieldLabel>
          <Input
            type="date"
            key={`from-${searchParams.get("dateFrom")}`}
            defaultValue={searchParams.get("dateFrom") ?? ""}
            onChange={(e) => setParam("dateFrom", e.target.value || undefined)}
          />
        </div>
        <div className="space-y-2">
          <FieldLabel>Hasta</FieldLabel>
          <Input
            type="date"
            key={`to-${searchParams.get("dateTo")}`}
            defaultValue={searchParams.get("dateTo") ?? ""}
            onChange={(e) => setParam("dateTo", e.target.value || undefined)}
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <FieldLabel>Ordenar</FieldLabel>
        <Select
          value={(searchParams.get("sort") as AdSort) ?? "days_active"}
          onValueChange={(v) => setParam("sort", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="days_active">Días activos</SelectItem>
            <SelectItem value="recent">Más recientes</SelectItem>
            <SelectItem value="engagement">Engagement</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
