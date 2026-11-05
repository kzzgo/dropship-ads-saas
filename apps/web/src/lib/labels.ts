import type { AdCta, AdFormat, CountryCode, Niche, Platform } from "@/types";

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
  facebook: "Facebook",
  instagram: "Instagram",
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
