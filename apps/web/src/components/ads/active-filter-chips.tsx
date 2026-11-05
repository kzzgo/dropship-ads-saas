"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { csv } from "@/components/ads/filter-params";
import { DAYS_ACTIVE_MAX } from "@/lib/ads-constants";
import { parseAdFilters } from "@/lib/ads/filters";
import { countryName } from "@/lib/countries";
import { formatNumber } from "@/lib/format";
import {
  CTA_LABELS,
  DATE_PRESET_LABELS,
  FORMAT_LABELS,
  NICHE_LABELS,
  PLATFORM_LABELS,
} from "@/lib/labels";
import type { AdCta, AdFormat, DatePreset, Niche, Platform } from "@/types";

type Chip = {
  key: string;
  label: string;
  text: string;
  /** Params resultantes al quitar este chip. */
  remove: Record<string, string | undefined>;
};

export function ActiveFilterChips({ total }: { total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const get = (k: string) => searchParams.get(k) ?? undefined;
  const chips: Chip[] = [];

  const q = get("q");
  if (q) chips.push({ key: "q", label: "Texto", text: q, remove: { q: undefined } });

  const countries = csv(get("countries"));
  for (const c of countries) {
    chips.push({
      key: `countries:${c}`,
      label: "País",
      text: countryName(c),
      remove: { countries: countries.filter((x) => x !== c).join(",") || undefined },
    });
  }
  const platforms = csv(get("platforms"));
  for (const p of platforms) {
    chips.push({
      key: `platforms:${p}`,
      label: "Plataforma",
      text: PLATFORM_LABELS[p as Platform] ?? p,
      remove: { platforms: platforms.filter((x) => x !== p).join(",") || undefined },
    });
  }
  const simple: [string, string, Record<string, string>][] = [
    ["format", "Formato", FORMAT_LABELS as Record<AdFormat, string>],
    ["niche", "Nicho", NICHE_LABELS as Record<Niche, string>],
    ["cta", "CTA", CTA_LABELS as Record<AdCta, string>],
  ];
  for (const [key, label, map] of simple) {
    const v = get(key);
    if (v) chips.push({ key, label, text: map[v] ?? v, remove: { [key]: undefined } });
  }
  const scoreMin = parseAdFilters({ score_min: get("score_min") }).scoreMin;
  if (scoreMin) {
    chips.push({
      key: "score_min",
      label: "Score mínimo",
      text: `Score ≥ ${scoreMin}`,
      remove: { score_min: undefined },
    });
  }
  const preset = get("datePreset");
  if (preset && preset !== "all") {
    chips.push({
      key: "datePreset",
      label: "Fecha",
      text: DATE_PRESET_LABELS[preset as DatePreset] ?? preset,
      remove: { datePreset: undefined },
    });
  }
  const dMin = get("daysMin");
  const dMax = get("daysMax");
  if (dMin || dMax) {
    chips.push({
      key: "days",
      label: "Días activos",
      text: `${dMin ?? 0} – ${dMax ?? `${DAYS_ACTIVE_MAX}+`}`,
      remove: { daysMin: undefined, daysMax: undefined },
    });
  }
  function apply(remove: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(remove)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    params.delete("page");
    const qs = params.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }

  if (!chips.length) return null;

  return (
    <div className={`mb-4 flex flex-wrap items-center gap-2 ${pending ? "opacity-70" : ""}`}>
      <span className="text-sm text-muted-foreground tabular">
        {formatNumber(total)} {total === 1 ? "resultado" : "resultados"}
      </span>
      {chips.map((c) => (
        <span
          key={c.key}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-primary/40 bg-brand-subtle pr-1 pl-2.5 text-xs font-medium"
        >
          {c.text}
          <button
            type="button"
            aria-label={`Quitar filtro ${c.label}: ${c.text}`}
            onClick={() => apply(c.remove)}
            className="grid size-5 place-items-center rounded-full outline-none hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X aria-hidden className="size-3" />
          </button>
        </span>
      ))}
      <Button
        variant="ghost"
        size="xs"
        onClick={() => startTransition(() => router.push(pathname))}
      >
        Limpiar
      </Button>
    </div>
  );
}
