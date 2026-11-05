import type {
  AdCta,
  AdFormat,
  AdSort,
  CountryCode,
  DatePreset,
  Niche,
  Platform,
  PublisherPlatform,
} from "@/types";

export const COUNTRY_LABELS: Record<CountryCode, string> = {
  ES: "España",
  US: "Estados Unidos",
  FR: "Francia",
  DE: "Alemania",
  IT: "Italia",
  GB: "Reino Unido",
  MX: "México",
  BR: "Brasil",
  CA: "Canadá",
  AU: "Australia",
};

export const NICHE_LABELS: Record<Niche, string> = {
  beauty: "Beauty",
  fitness: "Fitness",
  home: "Hogar",
  pets: "Mascotas",
  gadgets: "Gadgets",
  fashion: "Moda",
  health: "Salud",
  kids: "Kids",
  outdoors: "Outdoor",
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  meta: "Meta",
  tiktok: "TikTok",
  google: "Google",
};

export const PUBLISHER_LABELS: Record<PublisherPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  messenger: "Messenger",
  audience_network: "Audience Network",
};

export const DATE_PRESET_LABELS: Record<DatePreset, string> = {
  "7": "Últimos 7 días",
  "30": "Últimos 30 días",
  "90": "Últimos 90 días",
  all: "Todo",
};

export const SORT_LABELS: Record<AdSort, string> = {
  score_total: "Score",
  days_active: "Días activos",
  recent: "Más recientes",
};

export const FORMAT_LABELS: Record<AdFormat, string> = {
  image: "Imagen",
  video: "Vídeo",
  carousel: "Carrusel",
};

export const CTA_LABELS: Record<AdCta, string> = {
  shop_now: "Shop Now",
  learn_more: "Learn More",
  sign_up: "Sign Up",
  get_offer: "Get Offer",
  buy_now: "Buy Now",
  order_now: "Order Now",
};
