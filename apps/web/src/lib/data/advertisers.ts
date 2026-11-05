import { advertisers as mockAdvertisers } from "@/lib/mocks";
import { createClient } from "@/lib/supabase/server";
import { shouldUseMocks } from "@/lib/data/source";
import { NICHE_LABELS } from "@/lib/labels";
import { isEuUkCountry } from "@/lib/countries";
import type { Advertiser, CountryCode, Niche } from "@/types";

/** Fila mínima de `ads_search` para agregar anunciantes (no existe tabla de anunciantes). */
export type AdvertiserAdRow = {
  page_id: string;
  advertiser: string | null;
  is_active: boolean | null;
  days_active: number | null;
  countries: string[] | null;
  niche: string | null;
  landing_url: string | null;
  score_total?: number | string | null;
};

const ADVERTISER_SELECT = "page_id,advertiser,is_active,days_active,countries,niche,landing_url,score_total";
const MAX_ROWS = 5000;

/** Agrupa filas de ads por `page_id` (distinct) → `Advertiser`. Exportado para tests. */
export function aggregateAdvertisers(rows: AdvertiserAdRow[]): Advertiser[] {
  const groups = new Map<string, AdvertiserAdRow[]>();
  for (const r of rows) {
    if (!r.page_id) continue;
    const g = groups.get(r.page_id);
    if (g) g.push(r);
    else groups.set(r.page_id, [r]);
  }
  return [...groups.entries()].map(([id, g]) => {
    const named = g.find((r) => r.advertiser);
    const country = g.flatMap((r) => r.countries ?? []).find(isEuUkCountry);
    const niche = g.map((r) => r.niche).find((n): n is Niche => !!n && n in NICHE_LABELS);
    const landing = g.find((r) => r.landing_url)?.landing_url ?? "";
    const days = g.reduce((acc, r) => acc + (r.days_active ?? 0), 0);
    return {
      id,
      name: named?.advertiser ?? "Anunciante desconocido",
      logoUrl: "",
      country: (country ?? "ES") as CountryCode,
      niche: niche ?? "gadgets",
      storeUrl: landing,
      activeAds: g.filter((r) => r.is_active !== false).length,
      avgDaysActive: Math.round(days / g.length),
    };
  });
}

export async function listAdvertisers(): Promise<Advertiser[]> {
  if (!shouldUseMocks()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ads_search")
      .select(ADVERTISER_SELECT)
      .order("score_total", { ascending: false })
      .limit(MAX_ROWS);
    if (error) throw new Error(`ads_search: ${error.message}`);
    return aggregateAdvertisers((data ?? []) as unknown as AdvertiserAdRow[]);
  }
  await Promise.resolve();
  return mockAdvertisers;
}

export async function getAdvertiserById(id: string): Promise<Advertiser | null> {
  if (!shouldUseMocks()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ads_search")
      .select(ADVERTISER_SELECT)
      .eq("page_id", id)
      .limit(MAX_ROWS);
    if (error) throw new Error(`ads_search: ${error.message}`);
    return aggregateAdvertisers((data ?? []) as unknown as AdvertiserAdRow[])[0] ?? null;
  }
  await Promise.resolve();
  return mockAdvertisers.find((a) => a.id === id) ?? null;
}
