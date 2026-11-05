/** Plataforma del ad (contrato). MVP: solo Meta. */
export type Platform = "meta" | "tiktok" | "google";
/** Placement dentro de Meta (raw `publisher_platforms`). */
export type PublisherPlatform =
  | "facebook"
  | "instagram"
  | "messenger"
  | "audience_network";
export type AdFormat = "image" | "video" | "carousel";
export type AdCta =
  | "shop_now"
  | "learn_more"
  | "sign_up"
  | "get_offer"
  | "buy_now"
  | "order_now";
export type Niche =
  | "beauty"
  | "fitness"
  | "home"
  | "pets"
  | "gadgets"
  | "fashion"
  | "health"
  | "kids"
  | "outdoors";

export type CountryCode =
  | "ES"
  | "US"
  | "FR"
  | "DE"
  | "IT"
  | "GB"
  | "MX"
  | "BR"
  | "CA"
  | "AU";

export interface Advertiser {
  id: string;
  name: string;
  logoUrl: string;
  country: CountryCode;
  niche: Niche;
  storeUrl: string;
  activeAds: number;
  avgDaysActive: number;
  followers?: number;
}

export interface Product {
  id: string;
  title: string;
  imageUrl: string;
  price: number;
  currency: string;
  niche: Niche;
  advertiserId: string;
  landingUrl: string;
  category: string;
}

/** Ad con la forma del contrato (`ads` + `ad_scores`, docs/CONTRACTS.md). */
export interface Ad {
  id: string;
  platform: Platform;
  ad_archive_id: string;
  page_id: string;
  /** Nombre de la página/anunciante. */
  advertiser: string;
  headline: string;
  body: string;
  cta: AdCta;
  format: AdFormat;
  niche: Niche;
  days_active: number;
  variants_count: number;
  creative_hash: string;
  eu_total_reach: number | null;
  /** ISO-3166 alpha-2 (UE + UK). */
  countries: string[];
  media_urls: string[];
  thumb_url?: string;
  landing_url: string;
  first_seen: string;
  last_seen: string;
  /** 0–100 (ad_scores.score_total). */
  score_total: number;
  publisher_platforms: PublisherPlatform[];
  is_video: boolean;
  product_id?: string;
}

/** Snapshot histórico de un ad (alcance UE por fecha). */
export interface AdSnapshot {
  date: string;
  eu_total_reach: number;
}

export interface Collection {
  id: string;
  name: string;
  adIds: string[];
  createdAt: string;
  updatedAt: string;
}

/** Contrato `/api/shopify/stats` (fase 1, sin ROAS). */
export type ShopifyStatsRange = "7d" | "30d";

export interface ShopifyStats {
  shop?: string;
  range: ShopifyStatsRange;
  from?: string;
  to?: string;
  currency: string;
  totalSales: number;
  orderCount: number;
  aov: number;
  topProducts: { productId: string; title: string; quantity: number; revenue: number }[];
}

/** Forma antigua (con ROAS) usada solo por el mock legado. */
export interface ShopifyMockStats {
  storeName: string;
  currency: string;
  revenue30d: number;
  orders30d: number;
  aov: number;
  roas: number;
  adSpend30d: number;
  conversionRate: number;
  topProducts: { productId: string; title: string; revenue: number; units: number }[];
  daily: { date: string; revenue: number; spend: number; orders: number }[];
}

export type AdSort = "score_total" | "days_active" | "recent";

export type DatePreset = "7" | "30" | "90" | "all";

export interface AdFilters {
  q?: string;
  countries?: string[];
  platforms?: Platform[];
  format?: AdFormat;
  niche?: Niche;
  cta?: AdCta;
  /** Score mínimo 0-100 (`score_total >= scoreMin`). */
  scoreMin?: number;
  daysMin?: number;
  daysMax?: number;
  datePreset?: DatePreset;
  sort?: AdSort;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}
