import { isEuUkCountry } from "@/lib/countries";
import { CTA_LABELS, FORMAT_LABELS, NICHE_LABELS } from "@/lib/labels";
import type {
  AdCta,
  AdFilters,
  AdFormat,
  AdSort,
  DatePreset,
  Niche,
  Platform,
} from "@/types";

const PLATFORMS: Platform[] = ["meta", "tiktok", "google"];
const SORTS: AdSort[] = ["score_total", "days_active", "recent"];
const PRESETS: DatePreset[] = ["7", "30", "90", "all"];

export const SCORE_MIN_MAX = 100;
export const SCORE_MIN_STEP = 5;

export type RawParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function list(v: string | string[] | undefined): string[] {
  const raw = Array.isArray(v) ? v.join(",") : (v ?? "");
  return [...new Set(raw.split(",").map((x) => x.trim()).filter(Boolean))];
}

function oneOf<T extends string>(v: string | undefined, allowed: readonly T[]): T | undefined {
  return allowed.find((a) => a === v);
}

function int(v: string | undefined): number | undefined {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : undefined;
}

/** Número finito acotado a 0-100; no numérico → undefined. 0 equivale a "sin filtro". */
function scoreMin(v: string | undefined): number | undefined {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(v);
  if (!Number.isFinite(n)) return undefined;
  const clamped = Math.min(SCORE_MIN_MAX, Math.max(0, n));
  return clamped > 0 ? clamped : undefined;
}

/** Parsea los `searchParams` de /ads (CSV en multi-valor) al contrato `AdFilters`. Tolerante: ignora lo inválido. */
export function parseAdFilters(params: RawParams): AdFilters {
  const q = first(params.q)?.trim();
  const countries = list(params.countries)
    .map((c) => c.toUpperCase())
    .filter(isEuUkCountry);
  const platforms = list(params.platforms).filter((p): p is Platform =>
    PLATFORMS.includes(p as Platform),
  );
  const page = int(first(params.page));
  return {
    q: q || undefined,
    countries: countries.length ? countries : undefined,
    platforms: platforms.length ? platforms : undefined,
    format: oneOf(first(params.format), Object.keys(FORMAT_LABELS) as AdFormat[]),
    niche: oneOf(first(params.niche), Object.keys(NICHE_LABELS) as Niche[]),
    cta: oneOf(first(params.cta), Object.keys(CTA_LABELS) as AdCta[]),
    scoreMin: scoreMin(first(params.score_min)),
    daysMin: int(first(params.daysMin)),
    daysMax: int(first(params.daysMax)),
    datePreset: oneOf(first(params.datePreset), PRESETS),
    sort: oneOf(first(params.sort), SORTS),
    page: page && page > 0 ? page : undefined,
  };
}
