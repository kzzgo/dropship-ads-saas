import type { ArtKind } from "./ad-art";

/** TODO el contenido numérico de la landing es de demostración (se etiqueta «Example data» en la UI). */
export type Ad = {
  id: string;
  brand: string;
  art: ArtKind;
  format: "static" | "video";
  industry: "Apparel" | "Footwear" | "Accessories" | "Home";
  tag?: "Scaling" | "Top performer" | "New";
  ctr: number;
  cpc: number;
  roas: number;
};

export const ADS: Ad[] = [
  { id: "a1", brand: "Nova Studio", art: "hoodie", format: "video", industry: "Apparel", tag: "Scaling", ctr: 3.9, cpc: 1.12, roas: 5.2 },
  { id: "a2", brand: "Aurum", art: "sneaker", format: "static", industry: "Footwear", tag: "Top performer", ctr: 4.8, cpc: 0.98, roas: 6.1 },
  { id: "a3", brand: "Zenith Co", art: "cap", format: "video", industry: "Accessories", tag: "New", ctr: 3.5, cpc: 1.2, roas: 4.7 },
  { id: "a4", brand: "Form & Co", art: "tote", format: "static", industry: "Accessories", ctr: 4.1, cpc: 1.05, roas: 5.3 },
  { id: "a5", brand: "Lumen Goods", art: "bottle", format: "static", industry: "Home", tag: "Scaling", ctr: 3.2, cpc: 1.31, roas: 4.2 },
  { id: "a6", brand: "Tempo", art: "watch", format: "video", industry: "Accessories", tag: "Top performer", ctr: 5.0, cpc: 0.91, roas: 6.4 },
  { id: "a7", brand: "Dune", art: "bag", format: "static", industry: "Accessories", tag: "New", ctr: 3.0, cpc: 1.4, roas: 3.9 },
  { id: "a8", brand: "Ember", art: "mug", format: "video", industry: "Home", ctr: 2.8, cpc: 1.22, roas: 3.6 },
];

export const COMPETITORS = [
  { rank: 1, name: "Nova Studio", rev: "$1.2M", growth: "+8.1%", up: true, spark: [4, 5, 5, 6, 7, 7, 9] },
  { rank: 2, name: "Zenith Co", rev: "$980K", growth: "+6.3%", up: true, spark: [6, 5, 6, 7, 6, 8, 8] },
  { rank: 3, name: "Aurum", rev: "$910K", growth: "+4.7%", up: true, spark: [5, 6, 5, 6, 6, 7, 7] },
  { rank: 4, name: "Tempo", rev: "$640K", growth: "-1.2%", up: false, spark: [7, 7, 6, 6, 5, 6, 5] },
];

function series(base: number, amp: number, n: number, seed: number, growth: number) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, (_, i) => base + growth * i + (rnd() - 0.5) * amp);
}

export type Range = "7d" | "30d" | "90d";
export type Scope = "store" | "competitors" | "industry";

const POINTS: Record<Range, number> = { "7d": 7, "30d": 30, "90d": 45 };
const BASE: Record<Scope, number> = { store: 9000, competitors: 14000, industry: 11000 };

export function revenueSeries(range: Range, scope: Scope) {
  const n = POINTS[range];
  const v = series(BASE[scope], BASE[scope] * 0.18, n, range.length * 31 + scope.length, (BASE[scope] * 0.9) / n);
  const day = (i: number) => (range === "90d" ? `W${i + 1}` : `D${i + 1}`);
  return v.map((y, i) => ({ x: day(i), y: Math.round(y) }));
}

export const REVENUE_TOTAL: Record<Scope, Record<Range, string>> = {
  store: { "7d": "$118,240", "30d": "$482,930", "90d": "$1.41M" },
  competitors: { "7d": "$214,700", "30d": "$868,100", "90d": "$2.56M" },
  industry: { "7d": "$1.9M", "30d": "$7.6M", "90d": "$22.4M" },
};
export const REVENUE_GROWTH: Record<Scope, string> = { store: "+12.4%", competitors: "+7.2%", industry: "+3.1%" };

export const KPIS = [
  { key: "CTR", value: "3.8%", delta: "+0.2%", good: true, data: [3.1, 3.3, 3.2, 3.5, 3.6, 3.7, 3.8] },
  { key: "CPC", value: "$1.24", delta: "-3.7%", good: true, data: [1.4, 1.38, 1.33, 1.3, 1.29, 1.26, 1.24] },
  { key: "ROAS", value: "4.6x", delta: "+11.9%", good: true, data: [3.5, 3.8, 3.9, 4.1, 4.3, 4.4, 4.6] },
];

export const VARIANTS = [
  { id: "v1", label: "Variant A", art: "hoodie" as ArtKind, tone: 0, ctr: 4.1, roas: 5.3, spend: "$1.2k", ctrS: [2.8, 3.1, 3.0, 3.5, 3.8, 3.9, 4.1], roasS: [3.9, 4.2, 4.1, 4.6, 5.0, 5.1, 5.3], spendS: [0.2, 0.4, 0.6, 0.8, 0.9, 1.1, 1.2] },
  { id: "v2", label: "Variant B", art: "sneaker" as ArtKind, tone: 0, ctr: 3.4, roas: 4.1, spend: "$1.1k", ctrS: [3.0, 2.9, 3.1, 3.2, 3.1, 3.3, 3.4], roasS: [3.5, 3.6, 3.8, 3.7, 4.0, 4.0, 4.1], spendS: [0.2, 0.3, 0.5, 0.7, 0.8, 1.0, 1.1] },
  { id: "v3", label: "Variant C", art: "tote" as ArtKind, tone: 0, ctr: 2.9, roas: 3.6, spend: "$0.9k", ctrS: [2.6, 2.7, 2.8, 2.7, 2.9, 2.8, 2.9], roasS: [3.2, 3.4, 3.3, 3.5, 3.4, 3.6, 3.6], spendS: [0.1, 0.2, 0.4, 0.5, 0.6, 0.8, 0.9] },
];
