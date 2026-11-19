/** TODO el contenido numérico de la landing es ilustrativo (nota «Illustrative data» bajo cada mockup). */
export type Ad = {
  id: string;
  brand: string;
  src: string;
  alt: string;
  format: "static" | "video";
  /** `corner` = botón pequeño abajo a la derecha; `center` = círculo grande centrado. */
  play?: "corner" | "center";
  industry: "Apparel" | "Footwear" | "Accessories";
  tag?: "Scaling" | "Top performer" | "New";
  ctr: number;
  cpc: number;
  roas: number;
};

export const ADS: Ad[] = [
  { id: "a1", brand: "Nova Studio", src: "/landing/ad-profile.webp", alt: "Monochrome profile portrait, ad creative", format: "video", play: "corner", industry: "Apparel", tag: "Scaling", ctr: 3.9, cpc: 1.12, roas: 5.2 },
  { id: "a2", brand: "Aurum", src: "/landing/ad-sneaker.webp", alt: "White sneaker, product ad creative", format: "static", industry: "Footwear", tag: "Top performer", ctr: 4.8, cpc: 0.98, roas: 6.1 },
  { id: "a3", brand: "Zenith Co", src: "/landing/ad-video.webp", alt: "Full-length model, video ad creative", format: "video", play: "center", industry: "Apparel", tag: "New", ctr: 3.5, cpc: 1.2, roas: 4.7 },
  { id: "a4", brand: "Form & Co", src: "/landing/ad-tote.webp", alt: "Black tote bag, product ad creative", format: "static", industry: "Accessories", ctr: 4.1, cpc: 1.05, roas: 5.3 },
];

export const COMPETITORS = [
  { rank: 1, name: "Nova Studio", rev: "$1.2M", growth: "+8.1%", avatar: "/landing/avatar-1.webp" },
  { rank: 2, name: "Zenith Co", rev: "$980K", growth: "+6.3%", avatar: "/landing/avatar-2.webp" },
  { rank: 3, name: "Aurum", rev: "$910K", growth: "+4.7%", avatar: "/landing/avatar-3.webp" },
];

export type Range = "7d" | "30d" | "90d";

/** Serie determinista (sin Math.random en render) con tendencia al alza y ruido suave. */
function series(n: number, seed: number): number[] {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return 20 + 62 * Math.pow(t, 1.15) + (rnd() - 0.5) * 5 + Math.sin(i * 0.7) * 2.2;
  });
}
export const REVENUE_SERIES: Record<Range, number[]> = { "7d": series(14, 3), "30d": series(36, 11), "90d": series(60, 7) };
export const REVENUE_TOTAL: Record<Range, string> = { "7d": "$118,240", "30d": "$482,930", "90d": "$1.41M" };
export const REVENUE_GROWTH: Record<Range, string> = { "7d": "+4.8%", "30d": "+12.4%", "90d": "+21.7%" };

export const KPIS = [
  { key: "CTR", value: "3.8%", delta: "+0.2%", up: true },
  { key: "CPC", value: "$1.24", delta: "-3.7%", up: false },
  { key: "ROAS", value: "4.6x", delta: "+11.9%", up: true },
];
export const ROAS_BARS = [3.2, 3.4, 3.3, 3.8, 3.7, 4.0, 4.2, 4.1, 4.5, 4.6, 4.9];

export const VARIANTS = [
  { id: "v1", label: "Variant A", src: "/landing/create-hoodie.webp", ctr: 4.1, roas: 5.3, spend: "$1.2k", ctrS: [2.8, 3.1, 3.0, 3.5, 3.8, 3.9, 4.1], roasS: [3.9, 4.2, 4.1, 4.6, 5.0, 5.1, 5.3], spendS: [0.2, 0.4, 0.6, 0.8, 0.9, 1.1, 1.2] },
  { id: "v2", label: "Variant B", src: "/landing/ad-tote.webp", ctr: 3.4, roas: 4.1, spend: "$1.1k", ctrS: [3.0, 2.9, 3.1, 3.2, 3.1, 3.3, 3.4], roasS: [3.5, 3.6, 3.8, 3.7, 4.0, 4.0, 4.1], spendS: [0.2, 0.3, 0.5, 0.7, 0.8, 1.0, 1.1] },
  { id: "v3", label: "Variant C", src: "/landing/ad-sneaker.webp", ctr: 2.9, roas: 3.6, spend: "$0.9k", ctrS: [2.6, 2.7, 2.8, 2.7, 2.9, 2.8, 2.9], roasS: [3.2, 3.4, 3.3, 3.5, 3.4, 3.6, 3.6], spendS: [0.1, 0.2, 0.4, 0.5, 0.6, 0.8, 0.9] },
];
