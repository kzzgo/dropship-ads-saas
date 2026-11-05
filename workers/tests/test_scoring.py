import pytest
from src.models import Ad
from src.scoring import score_v1, effective_weights
from src.config import ScoreWeights

def ad(i, days, active=True, variants=1, countries=1):
    return Ad(ad_archive_id=str(i), page_id="p", days_active=days, is_active=active,
              variants_count=variants, countries=[f"C{n}" for n in range(countries)])

W = ScoreWeights(0.5, 0.3, 0.2)

def test_with_engagement_uses_base_weights():
    s = score_v1(ad(1, 30, variants=5, countries=4), engagement=5000)
    assert s.weights_used == pytest.approx({"conversion_est": 0.5, "sales_est": 0.3, "engagement": 0.2})
    exp = 100 * (0.5 * s.conversion_est + 0.3 * s.sales_est + 0.2 * s.engagement)
    assert s.score_total == pytest.approx(exp, abs=0.05)

def test_without_engagement_redistributes():
    w = effective_weights(W, has_engagement=False)
    assert w["engagement"] == 0
    assert w["conversion_est"] == pytest.approx(0.625) and w["sales_est"] == pytest.approx(0.375)
    s = score_v1(ad(1, 60, variants=20, countries=10))
    assert s.engagement is None and s.score_total == pytest.approx(100.0)

def test_ranking_coherent():
    strong = score_v1(ad(1, 60, True, 15, 8), engagement=8000)
    mid = score_v1(ad(2, 20, True, 3, 2), engagement=500)
    weak = score_v1(ad(3, 2, False, 1, 1), engagement=10)
    assert strong.score_total > mid.score_total > weak.score_total
    # longevidad pesa más que duplicados
    longevo = score_v1(ad(4, 60, True, 1, 1))
    clonado = score_v1(ad(5, 2, False, 20, 1))
    assert longevo.score_total > clonado.score_total

import math
def test_reach_log_scale():
    full = score_v1(ad(9, 10), engagement=1_000_000).engagement
    over = score_v1(ad(9, 10), engagement=50_000_000).engagement
    mid = score_v1(ad(9, 10), engagement=1000).engagement
    assert full == 1.0 and over == 1.0
    assert mid == pytest.approx(math.log10(1001) / math.log10(1_000_001), abs=1e-3)

def test_score_total_in_0_100():
    for a, e in [(ad(1, 0, False), None), (ad(2, 999, True, 99, 99), 10**9), (ad(3, 10), 100)]:
        assert 0 <= score_v1(a, engagement=e).score_total <= 100
