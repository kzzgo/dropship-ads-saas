import { CTA_LABELS } from "@/lib/labels";
import type {
  Ad,
  AdCta,
  AdFilters,
  AdFormat,
  AdSnapshot,
  Platform,
  PublisherPlatform,
} from "@/types";

/** Fila de la vista `ads_search` (0008 = ads.* + score_total v1 + publisher_platforms). */
export type AdRow = {
  id: number | string;
  platform: string;
  ad_archive_id: string;
  page_id: string;
  advertiser: string | null;
  first_seen: string;
  last_seen: string;
  days_active: number | null;
  body: string | null;
  title: string | null;
  cta: string | null;
  media_urls: string[] | null;
  landing_url: string | null;
  countries: string[] | null;
  variants_count: number | null;
  creative_hash: string | null;
  eu_total_reach: number | string | null;
  score_total: number | string | null;
  niche?: string | null;
  format?: string | null;
  publisher_platforms: string[] | null;
  raw?: Record<string, unknown> | null;
};

const PLATFORMS: Platform[] = ["meta", "tiktok", "google"];
const PUBLISHERS: PublisherPlatform[] = ["facebook", "instagram", "messenger", "audience_network"];
const VIDEO_RE = /\.(mp4|mov|webm|m3u8)(\?|$)/i;

/** "SHOP_NOW" / "Shop now" → "shop_now"; desconocido → "learn_more". */
export function normalizeCta(raw: string | null | undefined): AdCta {
  const k = (raw ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  return k in CTA_LABELS ? (k as AdCta) : "learn_more";
}

function num(v: number | string | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function rawString(raw: AdRow["raw"], key: string): string | undefined {
  const v = raw?.[key];
  return typeof v === "string" ? v : undefined;
}

/** Mapper DB → contrato `Ad`. `niche`/`format`: columnas (0013) primero, luego `raw`, luego defaults. */
export function mapAdRow(row: AdRow): Ad {
  const media = row.media_urls ?? [];
  const isVideo = media.some((u) => VIDEO_RE.test(u));
  const storedFormat = (row.format ?? rawString(row.raw, "format") ?? "").toLowerCase();
  const format: AdFormat =
    storedFormat === "image" || storedFormat === "video" || storedFormat === "carousel"
      ? storedFormat
      : isVideo
        ? "video"
        : media.length > 1
          ? "carousel"
          : "image";
  const platform = PLATFORMS.includes(row.platform as Platform)
    ? (row.platform as Platform)
    : "meta";
  return {
    id: String(row.id),
    platform,
    ad_archive_id: row.ad_archive_id,
    page_id: row.page_id,
    advertiser: row.advertiser ?? "Anunciante desconocido",
    headline: row.title ?? "",
    body: row.body ?? "",
    cta: normalizeCta(row.cta),
    format,
    niche: ((row.niche ?? rawString(row.raw, "niche")) as Ad["niche"]) ?? "gadgets",
    days_active: row.days_active ?? 0,
    variants_count: row.variants_count ?? 1,
    creative_hash: row.creative_hash ?? "",
    eu_total_reach: num(row.eu_total_reach),
    countries: row.countries ?? [],
    media_urls: media,
    thumb_url: media.find((u) => !VIDEO_RE.test(u)),
    landing_url: row.landing_url ?? "",
    first_seen: row.first_seen,
    last_seen: row.last_seen,
    score_total: Math.round((num(row.score_total) ?? 0) * 100) / 100,
    publisher_platforms: (row.publisher_platforms ?? [])
      .map((p) => p.toLowerCase())
      .filter((p): p is PublisherPlatform => PUBLISHERS.includes(p as PublisherPlatform)),
    is_video: format === "video",
  };
}

export type SnapshotRow = { captured_at: string; eu_total_reach: number | string | null };

/** Solo snapshots reales con alcance; sin datos → [] (el detalle oculta el gráfico). */
export function mapSnapshotRows(rows: SnapshotRow[]): AdSnapshot[] {
  return rows
    .filter((r) => num(r.eu_total_reach) !== null)
    .map((r) => ({ date: r.captured_at.slice(0, 10), eu_total_reach: num(r.eu_total_reach)! }));
}

/** Escapa la búsqueda para un filtro `or=(...)` de PostgREST. */
export function sanitizeSearch(q: string): string {
  return q.replace(/[,()*%\\"]/g, " ").replace(/\s+/g, " ").trim();
}

export const AD_SELECT =
  "id,platform,ad_archive_id,page_id,advertiser,first_seen,last_seen,days_active,body,title,cta,media_urls,landing_url,countries,variants_count,creative_hash,eu_total_reach,score_total,niche,format,publisher_platforms,raw";

export type FilterBuilder = {
  or(f: string): FilterBuilder;
  overlaps(c: string, v: string[]): FilterBuilder;
  in(c: string, v: string[]): FilterBuilder;
  ilike(c: string, v: string): FilterBuilder;
  eq(c: string, v: string): FilterBuilder;
  gte(c: string, v: number | string): FilterBuilder;
  lte(c: string, v: number | string): FilterBuilder;
};

/** Aplica `AdFilters` a una query PostgREST de `ads_search`. */
export function applyAdFilters(qb: FilterBuilder, f: AdFilters): FilterBuilder {
  let q = qb;
  const text = f.q ? sanitizeSearch(f.q) : "";
  if (text) q = q.or(`title.ilike.*${text}*,body.ilike.*${text}*,advertiser.ilike.*${text}*`);
  if (f.countries?.length) q = q.overlaps("countries", f.countries);
  if (f.platforms?.length) q = q.in("platform", f.platforms);
  if (f.cta) q = q.ilike("cta", f.cta);
  if (f.niche) q = q.eq("niche", f.niche);
  if (f.format) q = q.eq("format", f.format);
  if (typeof f.scoreMin === "number" && f.scoreMin > 0) q = q.gte("score_total", f.scoreMin);
  if (typeof f.daysMin === "number") q = q.gte("days_active", f.daysMin);
  if (typeof f.daysMax === "number") q = q.lte("days_active", f.daysMax);
  if (f.datePreset && f.datePreset !== "all") {
    q = q.gte("first_seen", new Date(Date.now() - Number(f.datePreset) * 86_400_000).toISOString());
  }
  return q;
}
