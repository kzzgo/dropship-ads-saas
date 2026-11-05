"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/ui/multi-select";
import { SearchInput } from "@/components/ui/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { csv } from "@/components/ads/filter-params";
import { DEFAULT_COUNTRIES, EU_UK_COUNTRIES } from "@/lib/countries";
import { DAYS_ACTIVE_MAX } from "@/lib/ads-constants";
import { SCORE_MIN_MAX, SCORE_MIN_STEP, parseAdFilters } from "@/lib/ads/filters";
import {
  CTA_LABELS,
  DATE_PRESET_LABELS,
  FORMAT_LABELS,
  NICHE_LABELS,
  PLATFORM_LABELS,
  SORT_LABELS,
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { AdCta, AdFormat, AdSort, DatePreset, Niche, Platform } from "@/types";

const COUNTRY_OPTIONS = EU_UK_COUNTRIES.map((c) => ({
  value: c.code,
  label: `${c.flag} ${c.name}`,
}));

// TikTok y Google llegarán después del MVP (solo Meta).
const PLATFORM_OPTIONS = (Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => ({
  value: p,
  label: PLATFORM_LABELS[p],
  disabled: p !== "meta",
  badge: p !== "meta" ? (
    <Badge variant="soon" size="sm">
      Pronto
    </Badge>
  ) : undefined,
}));

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-xs font-medium text-muted-foreground">{children}</div>;
}

export function AdFiltersPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const daysMin = Number(searchParams.get("daysMin") ?? 0);
  const daysMax = Number(searchParams.get("daysMax") ?? DAYS_ACTIVE_MAX);
  // Borrador mientras se arrastra; al confirmar se vuelve al valor de la URL.
  const [draft, setDraft] = useState<[number, number] | null>(null);
  const range = draft ?? [daysMin, daysMax];
  const scoreMinUrl = parseAdFilters({ score_min: searchParams.get("score_min") ?? undefined }).scoreMin ?? 0;
  const [scoreDraft, setScoreDraft] = useState<number | null>(null);
  const scoreMin = scoreDraft ?? scoreMinUrl;

  function push(params: URLSearchParams) {
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  function setParam(key: string, value?: string) {
    setMany({ [key]: value });
  }

  function setMany(entries: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(entries).forEach(([k, v]) => {
      if (!v || v === "all") params.delete(k);
      else params.set(k, v);
    });
    params.delete("page");
    push(params);
  }

  function clearAll() {
    startTransition(() => router.push(pathname));
  }

  const countries = csv(searchParams.get("countries"));
  const platforms = csv(searchParams.get("platforms"));

  return (
    <div
      className={cn(
        "space-y-4 rounded-xl border bg-card p-4",
        pending && "opacity-70",
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Filtros</h2>
        <Button variant="ghost" size="xs" onClick={clearAll}>
          Limpiar
        </Button>
      </div>

      <div className="space-y-2">
        <FieldLabel>Texto</FieldLabel>
        <SearchInput
          key={searchParams.get("q") ?? "q"}
          defaultValue={searchParams.get("q") ?? ""}
          placeholder="Headline, copy, página…"
          className="[&_input]:h-8 [&_input]:text-sm"
          onSearch={(v) => setParam("q", v.trim())}
          onClear={() => setParam("q", undefined)}
        />
      </div>

      <div className="space-y-2">
        <FieldLabel>Países</FieldLabel>
        <MultiSelect
          options={COUNTRY_OPTIONS}
          value={countries}
          onChange={(v) => setParam("countries", v.join(","))}
          placeholder={`${DEFAULT_COUNTRIES.join(", ")} (por defecto)`}
          searchPlaceholder="Buscar país…"
        />
      </div>

      <div className="space-y-2">
        <FieldLabel>Plataformas</FieldLabel>
        <MultiSelect
          options={PLATFORM_OPTIONS}
          value={platforms}
          onChange={(v) => setParam("platforms", v.join(","))}
          placeholder="Todas"
          searchPlaceholder="Buscar plataforma…"
        />
      </div>

      <div className="space-y-2">
        <FieldLabel>Formato</FieldLabel>
        <Select value={searchParams.get("format") ?? "all"} onValueChange={(v) => setParam("format", v)}>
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
        <Select value={searchParams.get("niche") ?? "all"} onValueChange={(v) => setParam("niche", v)}>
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
        <Select value={searchParams.get("cta") ?? "all"} onValueChange={(v) => setParam("cta", v)}>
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

      <div className="space-y-2">
        <FieldLabel>Fecha</FieldLabel>
        <Select
          value={searchParams.get("datePreset") ?? "all"}
          onValueChange={(v) => setParam("datePreset", v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(DATE_PRESET_LABELS) as DatePreset[]).map((d) => (
              <SelectItem key={d} value={d}>
                {DATE_PRESET_LABELS[d]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <FieldLabel>Score mínimo</FieldLabel>
          <span className="text-xs tabular">{scoreMin}</span>
        </div>
        <Slider
          min={0}
          max={SCORE_MIN_MAX}
          step={SCORE_MIN_STEP}
          value={[scoreMin]}
          aria-label="Score mínimo"
          onValueChange={(v) => setScoreDraft(v[0] ?? 0)}
          onValueCommit={(v) => {
            setScoreDraft(null);
            setParam("score_min", v[0] ? String(v[0]) : undefined);
          }}
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <FieldLabel>Días activos</FieldLabel>
          <span className="text-xs tabular">
            {range[0]} – {range[1] >= DAYS_ACTIVE_MAX ? `${DAYS_ACTIVE_MAX}+` : range[1]}
          </span>
        </div>
        <Slider
          min={0}
          max={DAYS_ACTIVE_MAX}
          step={1}
          value={range}
          aria-label="Días activos"
          onValueChange={(v) => setDraft([v[0] ?? 0, v[1] ?? DAYS_ACTIVE_MAX])}
          onValueCommit={(v) => {
            setDraft(null);
            setMany({
              daysMin: v[0] ? String(v[0]) : undefined,
              daysMax: (v[1] ?? DAYS_ACTIVE_MAX) < DAYS_ACTIVE_MAX ? String(v[1]) : undefined,
            });
          }}
        />
      </div>

      <div className="space-y-2">
        <FieldLabel>Ordenar</FieldLabel>
        <Select
          value={searchParams.get("sort") ?? "score_total"}
          onValueChange={(v) => setParam("sort", v === "score_total" ? undefined : v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SORT_LABELS) as AdSort[]).map((s) => (
              <SelectItem key={s} value={s}>
                {SORT_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
