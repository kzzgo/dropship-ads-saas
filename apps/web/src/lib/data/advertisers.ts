import { advertisers as mockAdvertisers } from "@/lib/mocks";
import { createClient } from "@/lib/supabase/server";
import { shouldUseMocks } from "@/lib/data/source";
import { isEuUkCountry } from "@/lib/countries";
import { ADS_PAGE_SIZE } from "@/lib/ads-constants";
import type { Advertiser, CountryCode, Niche, PaginatedResult, Platform } from "@/types";

/** Fila de `public.advertisers` (agregado por plataforma + page_id, mantenido por refresh_advertisers). */
export type AdvertiserRow = {
  platform: string;
  page_id: string;
  name: string | null;
  avatar_url: string | null;
  country: string | null;
  ads_count: number | null;
  active_ads_count: number | null;
  first_seen: string | null;
  last_seen: string | null;
  niche: string | null;
  store_url: string | null;
};

export const ADVERTISER_COLUMNS =
  "platform,page_id,name,avatar_url,country,ads_count,active_ads_count,first_seen,last_seen,niche,store_url";

const NICHES: readonly Niche[] = ["beauty", "fitness", "home", "pets", "gadgets", "fashion", "health", "kids", "outdoors"];
const DEFAULT_PLATFORM: Platform = "meta";

function toNiche(v: string | null): Niche {
  return NICHES.includes(v as Niche) ? (v as Niche) : "gadgets";
}

/** `store_url` se guarda como dominio (sin esquema); la UI necesita una URL absoluta. */
function toStoreUrl(v: string | null): string {
  const d = v?.trim();
  if (!d) return "";
  return /^https?:\/\//i.test(d) ? d : `https://${d}`;
}

/** Mapea una fila de la tabla al tipo `Advertiser`. `id` = page_id (así enlazan /ads/[id] y colecciones). */
export function mapAdvertiser(r: AdvertiserRow): Advertiser {
  const country = r.country && isEuUkCountry(r.country) ? r.country : "ES";
  const firstSeen = r.first_seen ? Date.parse(r.first_seen) : NaN;
  const lastSeen = r.last_seen ? Date.parse(r.last_seen) : NaN;
  const avgDaysActive =
    Number.isFinite(firstSeen) && Number.isFinite(lastSeen) && lastSeen >= firstSeen
      ? Math.round((lastSeen - firstSeen) / 86_400_000)
      : 0;
  return {
    id: r.page_id,
    name: r.name ?? "Anunciante desconocido",
    logoUrl: r.avatar_url ?? "",
    country: country as CountryCode,
    niche: toNiche(r.niche),
    storeUrl: toStoreUrl(r.store_url),
    activeAds: r.active_ads_count ?? 0,
    avgDaysActive,
  };
}

type QueryResult = PromiseLike<{ data: unknown; count?: number | null; error: { message: string } | null }>;
type AdvertisersQuery = {
  order: (col: string, opts: { ascending: boolean }) => AdvertisersQuery;
  eq: (col: string, val: string) => AdvertisersQuery;
  in: (col: string, vals: string[]) => AdvertisersQuery;
  range: (from: number, to: number) => QueryResult;
  limit: (n: number) => QueryResult;
};

/** Subconjunto del cliente Supabase que usan las queries (permite un fake en tests). */
export type AdvertisersClient = {
  from: (table: string) => {
    select: (cols: string, opts?: { count: "exact" }) => AdvertisersQuery;
  };
};

export type AdvertiserListOptions = { page?: number; pageSize?: number };

/** Paginación real (range + count exact), igual que /ads. `page` se acota a [1, pageCount]. */
export async function queryAdvertisers(
  client: AdvertisersClient,
  opts: AdvertiserListOptions = {},
): Promise<PaginatedResult<Advertiser>> {
  const pageSize = Math.max(1, opts.pageSize ?? ADS_PAGE_SIZE);
  const requested = Math.max(1, Math.floor(opts.page ?? 1));
  const run = async (page: number) => {
    const from = (page - 1) * pageSize;
    const res = await client
      .from("advertisers")
      .select(ADVERTISER_COLUMNS, { count: "exact" })
      .order("active_ads_count", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + pageSize - 1);
    if (res.error) throw new Error(`advertisers: ${res.error.message}`);
    return res;
  };
  let page = requested;
  let res = await run(page);
  const total = res.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) {
    page = pageCount;
    res = await run(page);
  }
  return {
    items: ((res.data ?? []) as AdvertiserRow[]).map(mapAdvertiser),
    total,
    page,
    pageSize,
    pageCount,
  };
}

/** Anunciantes para un conjunto de page_id (lookup de las tarjetas de /ads y colecciones). */
export async function queryAdvertisersByPageIds(
  client: AdvertisersClient,
  pageIds: string[],
  platform: Platform = DEFAULT_PLATFORM,
): Promise<Advertiser[]> {
  const ids = [...new Set(pageIds)];
  if (ids.length === 0) return [];
  const { data, error } = await client
    .from("advertisers")
    .select(ADVERTISER_COLUMNS)
    .eq("platform", platform)
    .in("page_id", ids)
    .limit(ids.length);
  if (error) throw new Error(`advertisers: ${error.message}`);
  return ((data ?? []) as AdvertiserRow[]).map(mapAdvertiser);
}

export async function queryAdvertiserByPageId(
  client: AdvertisersClient,
  pageId: string,
  platform: Platform = DEFAULT_PLATFORM,
): Promise<Advertiser | null> {
  const { data, error } = await client
    .from("advertisers")
    .select(ADVERTISER_COLUMNS)
    .eq("platform", platform)
    .eq("page_id", pageId)
    .limit(1);
  if (error) throw new Error(`advertisers: ${error.message}`);
  const row = ((data ?? []) as AdvertiserRow[])[0];
  return row ? mapAdvertiser(row) : null;
}

export async function listAdvertisers(opts: AdvertiserListOptions = {}): Promise<PaginatedResult<Advertiser>> {
  if (!shouldUseMocks()) {
    return queryAdvertisers((await createClient()) as unknown as AdvertisersClient, opts);
  }
  await Promise.resolve();
  const pageSize = Math.max(1, opts.pageSize ?? ADS_PAGE_SIZE);
  const total = mockAdvertisers.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Math.floor(opts.page ?? 1)), pageCount);
  const start = (page - 1) * pageSize;
  return { items: mockAdvertisers.slice(start, start + pageSize), total, page, pageSize, pageCount };
}

export async function listAdvertisersByPageIds(pageIds: string[], platform: Platform = DEFAULT_PLATFORM): Promise<Advertiser[]> {
  if (!shouldUseMocks()) {
    return queryAdvertisersByPageIds((await createClient()) as unknown as AdvertisersClient, pageIds, platform);
  }
  await Promise.resolve();
  const wanted = new Set(pageIds);
  return mockAdvertisers.filter((a) => wanted.has(a.id));
}

/** `id` = page_id; `platform` opcional (default 'meta'), así no cambian los enlaces existentes. */
export async function getAdvertiserById(id: string, platform: Platform = DEFAULT_PLATFORM): Promise<Advertiser | null> {
  if (!shouldUseMocks()) {
    return queryAdvertiserByPageId((await createClient()) as unknown as AdvertisersClient, id, platform);
  }
  await Promise.resolve();
  return mockAdvertisers.find((a) => a.id === id) ?? null;
}
