import { ads as mockAds } from "@/lib/mocks";
import { createClient } from "@/lib/supabase/server";
import {
  AD_SELECT,
  applyAdFilters,
  mapAdRow,
  mapSnapshotRows,
  type AdRow,
  type FilterBuilder,
  type SnapshotRow,
} from "@/lib/data/ads-db";
import { ADS_PAGE_SIZE } from "@/lib/ads-constants";
import { isEuUkCountry } from "@/lib/countries";
import { CTA_LABELS, FORMAT_LABELS, NICHE_LABELS } from "@/lib/labels";
import type {
  Ad,
  AdCta,
  AdFilters,
  AdFormat,
  AdSnapshot,
  AdSort,
  DatePreset,
  Niche,
  PaginatedResult,
  Platform,
} from "@/types";


const PLATFORMS: Platform[] = ["meta", "tiktok", "google"];
const SORTS: AdSort[] = ["score_total", "days_active", "recent"];
const PRESETS: DatePreset[] = ["7", "30", "90", "all"];

type RawParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function list(v: string | string[] | undefined): string[] {
  const raw = Array.isArray(v) ? v.join(",") : (v ?? "");
  return [...new Set(raw.split(",").map((x) => x.trim()).filter(Boolean))];
}

function oneOf<T extends string>(
  v: string | undefined,
  allowed: readonly T[],
): T | undefined {
  return allowed.find((a) => a === v);
}

function int(v: string | undefined): number | undefined {
  if (v === undefined || v.trim() === "") return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : undefined;
}

/** Parsea los `searchParams` de /ads (CSV en multi-valor) al contrato `AdFilters`. */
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
    daysMin: int(first(params.daysMin)),
    daysMax: int(first(params.daysMax)),
    datePreset: oneOf(first(params.datePreset), PRESETS),
    sort: oneOf(first(params.sort), SORTS),
    page: page && page > 0 ? page : undefined,
  };
}

export type AdSearchResult = PaginatedResult<Ad> & {
  /** `true` si la búsqueda devolvió 402 quota_exceeded. */
  quotaExceeded?: boolean;
  /** `true` si la tabla `ads` está vacía (sin filtros): el worker aún no ha cargado datos. */
  catalogEmpty?: boolean;
};

/** Mocks si falta env de Supabase o NEXT_PUBLIC_USE_MOCKS=true. */
export function shouldUseMockAds(): boolean {
  return (
    process.env.NEXT_PUBLIC_USE_MOCKS === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

const SORT_COLUMN: Record<AdSort, string> = {
  score_total: "score_total",
  days_active: "days_active",
  recent: "last_seen",
};

async function listAdsDb(filters: AdFilters): Promise<AdSearchResult> {
  const supabase = await createClient();
  const pageSize = filters.pageSize ?? ADS_PAGE_SIZE;
  const page = Math.max(1, filters.page ?? 1);
  const from = (page - 1) * pageSize;
  const base = supabase.from("ads_search").select(AD_SELECT, { count: "exact" });
  // Los filtros de supabase-js mutan el builder y devuelven `this`.
  applyAdFilters(base as unknown as FilterBuilder, filters);
  const query = base
    .order(SORT_COLUMN[filters.sort ?? "score_total"], { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + pageSize - 1);
  const { data, count, error } = await query;
  if (error) throw new Error(`ads_search: ${error.message}`);
  const total = count ?? 0;
  let catalogEmpty = false;
  if (total === 0) {
    const { count: all } = await supabase
      .from("ads")
      .select("id", { count: "exact", head: true });
    catalogEmpty = (all ?? 0) === 0;
  }
  return {
    items: ((data ?? []) as unknown as AdRow[]).map(mapAdRow),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    catalogEmpty,
  };
}

/**
 * Hoy filtra mocks; mañana consultará la búsqueda real.
 * // INTEGRATION(ad-search): GET /api/ads/search — mapear 402 {code:"quota_exceeded"} a `quotaExceeded: true`.
 */
export async function listAds(
  filters: AdFilters = {},
): Promise<AdSearchResult> {
  if (!shouldUseMockAds()) return listAdsDb(filters);
  let items = [...mockAds];

  const q = filters.q?.trim().toLowerCase();
  if (q) {
    items = items.filter(
      (a) =>
        a.headline.toLowerCase().includes(q) ||
        a.body.toLowerCase().includes(q) ||
        a.advertiser.toLowerCase().includes(q),
    );
  }
  if (filters.countries?.length) {
    const wanted = filters.countries;
    items = items.filter((a) => a.countries.some((c) => wanted.includes(c)));
  }
  if (filters.platforms?.length) {
    const wanted = filters.platforms;
    items = items.filter((a) => wanted.includes(a.platform));
  }
  if (filters.format) items = items.filter((a) => a.format === filters.format);
  if (filters.niche) items = items.filter((a) => a.niche === filters.niche);
  if (filters.cta) items = items.filter((a) => a.cta === filters.cta);
  if (typeof filters.daysMin === "number") {
    items = items.filter((a) => a.days_active >= filters.daysMin!);
  }
  if (typeof filters.daysMax === "number") {
    items = items.filter((a) => a.days_active <= filters.daysMax!);
  }
  if (filters.datePreset && filters.datePreset !== "all") {
    const from = new Date(Date.now() - Number(filters.datePreset) * 86_400_000)
      .toISOString()
      .slice(0, 10);
    items = items.filter((a) => a.first_seen >= from);
  }

  const sort = filters.sort ?? "score_total";
  items.sort((a, b) => {
    if (sort === "recent") return b.last_seen.localeCompare(a.last_seen);
    if (sort === "days_active") return b.days_active - a.days_active;
    return b.score_total - a.score_total;
  });

  const pageSize = filters.pageSize ?? ADS_PAGE_SIZE;
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, filters.page ?? 1), pageCount);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    pageCount,
  };
}

export async function getAdById(id: string): Promise<Ad | null> {
  if (!shouldUseMockAds()) {
    if (!/^\d+$/.test(id)) return null;
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ads_search")
      .select(AD_SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`ads_search: ${error.message}`);
    return data ? mapAdRow(data as unknown as AdRow) : null;
  }
  return mockAds.find((a) => a.id === id) ?? null;
}

export async function listAdsByAdvertiser(
  advertiserId: string,
  excludeAdId?: string,
): Promise<Ad[]> {
  if (!shouldUseMockAds()) {
    const supabase = await createClient();
    let q = supabase.from("ads_search").select(AD_SELECT).eq("page_id", advertiserId);
    if (excludeAdId) q = q.neq("id", excludeAdId);
    const { data, error } = await q.order("score_total", { ascending: false }).limit(8);
    if (error) throw new Error(`ads_search: ${error.message}`);
    return ((data ?? []) as unknown as AdRow[]).map(mapAdRow);
  }
  return mockAds.filter(
    (a) => a.page_id === advertiserId && a.id !== excludeAdId,
  );
}

/**
 * Histórico del alcance UE. BD: `ad_snapshots` reales (sin datos → [] y el detalle oculta el gráfico).
 * Mocks: serie determinista solo para desarrollo.
 */
export async function getAdSnapshots(id: string): Promise<AdSnapshot[]> {
  if (!shouldUseMockAds()) {
    if (!/^\d+$/.test(id)) return [];
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ad_snapshots")
      .select("captured_at,eu_total_reach")
      .eq("ad_id", id)
      .order("captured_at", { ascending: true })
      .limit(120);
    if (error) throw new Error(`ad_snapshots: ${error.message}`);
    return mapSnapshotRows((data ?? []) as SnapshotRow[]);
  }
  const ad = mockAds.find((a) => a.id === id);
  if (!ad || ad.eu_total_reach === null) return [];
  const points = Math.min(Math.max(ad.days_active, 2), 12);
  const start = Date.parse(ad.first_seen);
  const end = Date.parse(ad.last_seen);
  const total = ad.eu_total_reach;
  return Array.from({ length: points }, (_, i) => {
    const t = (i + 1) / points;
    return {
      date: new Date(start + (end - start) * (i / (points - 1))).toISOString().slice(0, 10),
      eu_total_reach: Math.round(total * Math.pow(t, 1.4)),
    };
  });
}
