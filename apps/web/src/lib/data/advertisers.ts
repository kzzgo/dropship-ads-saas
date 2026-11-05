import { advertisers as mockAdvertisers } from "@/lib/mocks";
import { createClient } from "@/lib/supabase/server";
import { shouldUseMocks } from "@/lib/data/source";
import { isEuUkCountry } from "@/lib/countries";
import type { Advertiser, CountryCode } from "@/types";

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
};

export const ADVERTISER_COLUMNS =
  "platform,page_id,name,avatar_url,country,ads_count,active_ads_count,first_seen,last_seen";
const MAX_ROWS = 1000;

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
    niche: "gadgets",
    storeUrl: "",
    activeAds: r.active_ads_count ?? 0,
    avgDaysActive,
  };
}

/** Subconjunto del cliente Supabase que usan las queries (permite un fake en tests). */
export type AdvertisersClient = {
  from: (table: string) => {
    select: (cols: string) => {
      order: (col: string, opts: { ascending: boolean }) => {
        limit: (n: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
      };
      eq: (col: string, val: string) => {
        limit: (n: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
      };
    };
  };
};

export async function queryAdvertisers(client: AdvertisersClient): Promise<Advertiser[]> {
  const { data, error } = await client
    .from("advertisers")
    .select(ADVERTISER_COLUMNS)
    .order("active_ads_count", { ascending: false })
    .limit(MAX_ROWS);
  if (error) throw new Error(`advertisers: ${error.message}`);
  return ((data ?? []) as AdvertiserRow[]).map(mapAdvertiser);
}

export async function queryAdvertiserByPageId(client: AdvertisersClient, pageId: string): Promise<Advertiser | null> {
  const { data, error } = await client
    .from("advertisers")
    .select(ADVERTISER_COLUMNS)
    .eq("page_id", pageId)
    .limit(1);
  if (error) throw new Error(`advertisers: ${error.message}`);
  const row = ((data ?? []) as AdvertiserRow[])[0];
  return row ? mapAdvertiser(row) : null;
}

export async function listAdvertisers(): Promise<Advertiser[]> {
  if (!shouldUseMocks()) {
    return queryAdvertisers((await createClient()) as unknown as AdvertisersClient);
  }
  await Promise.resolve();
  return mockAdvertisers;
}

export async function getAdvertiserById(id: string): Promise<Advertiser | null> {
  if (!shouldUseMocks()) {
    return queryAdvertiserByPageId((await createClient()) as unknown as AdvertisersClient, id);
  }
  await Promise.resolve();
  return mockAdvertisers.find((a) => a.id === id) ?? null;
}
