export type Platform = "facebook" | "instagram";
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

export interface Ad {
  id: string;
  advertiserId: string;
  productId?: string;
  headline: string;
  primaryText: string;
  creativeUrl: string;
  creativeThumbUrl: string;
  format: AdFormat;
  platforms: Platform[];
  country: CountryCode;
  niche: Niche;
  cta: AdCta;
  landingUrl: string;
  daysActive: number;
  firstSeenAt: string;
  lastSeenAt: string;
  engagementScore: number;
  likes: number;
  comments: number;
  shares: number;
  isVideo: boolean;
  pageName: string;
}

export interface Collection {
  id: string;
  name: string;
  description?: string;
  adIds: string[];
  createdAt: string;
  updatedAt: string;
  color: string;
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

export type AdSort = "days_active" | "recent" | "engagement";

export interface AdFilters {
  q?: string;
  country?: CountryCode | "all";
  platform?: Platform | "all";
  format?: AdFormat | "all";
  niche?: Niche | "all";
  cta?: AdCta | "all";
  daysMin?: number;
  daysMax?: number;
  dateFrom?: string;
  dateTo?: string;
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
