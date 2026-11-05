"""Scoring v1 explicable. Señales proxy, NO estimación real de ventas/conversión."""
import math
from typing import Optional
from .config import settings, ScoreWeights
from .models import Ad, AdScore

def _norm(v: float, cap: float) -> float:
    return max(0.0, min(1.0, v / cap)) if cap else 0.0

def effective_weights(w: ScoreWeights, has_engagement: bool) -> dict:
    raw = {"conversion_est": w.conversion_est, "sales_est": w.sales_est,
           "engagement": w.engagement if has_engagement else 0.0}
    total = sum(raw.values()) or 1.0
    return {k: v / total for k, v in raw.items()}  # redistribución proporcional

def score_v1(ad: Ad, engagement: Optional[int] = None, s=settings) -> AdScore:
    # conversion_est = longevidad: 80% días activos + 20% bonus si sigue activo
    conv = 0.8 * _norm(ad.days_active, s.cap_days_active) + 0.2 * (1.0 if ad.is_active else 0.0)
    # sales_est = 50% variantes/duplicados + 50% nº países
    sales = 0.5 * _norm(max(ad.variants_count - 1, 0), s.cap_variants - 1) + \
            0.5 * _norm(len(ad.countries), s.cap_countries)
    # engagement = eu_total_reach en escala log10 con tope cap_reach
    eng = None if engagement is None else min(1.0, math.log10(1 + max(engagement, 0)) / math.log10(1 + s.cap_reach))
    w = effective_weights(s.weights, eng is not None)
    total = w["conversion_est"] * conv + w["sales_est"] * sales + w["engagement"] * (eng or 0.0)
    return AdScore(
        ad_archive_id=ad.ad_archive_id, platform=ad.platform,
        conversion_est=round(conv, 4), sales_est=round(sales, 4),
        engagement=None if eng is None else round(eng, 4),
        score_total=round(total * 100, 2), weights_used=w,  # escala 0-100 (CONTRACTS)
        explanation={"days_active": ad.days_active, "is_active": ad.is_active,
                     "variants_count": ad.variants_count, "countries": len(ad.countries),
                     "eu_total_reach": engagement,
                     "note": "proxies heurísticos; sin datos reales de ventas"})
