import type { Ad } from "@/types";

/** Primera regla local que aplique; `null` si ninguna. */
export function getAdInsight(
  ad: Pick<Ad, "days_active" | "variants_count" | "score_total">,
): string | null {
  if (ad.days_active >= 30) {
    return `Evergreen: lleva ${ad.days_active} días activo. Buena señal de rentabilidad.`;
  }
  if (ad.variants_count >= 5) {
    return `Escalando: ${ad.variants_count} variantes del mismo copy en circulación.`;
  }
  if (ad.score_total >= 70) {
    return `Top ${ad.score_total}: entre los anuncios mejor puntuados.`;
  }
  return null;
}
