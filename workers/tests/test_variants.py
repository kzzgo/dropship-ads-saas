import asyncio
from src.variants import normalize_body, creative_hash
from src.adapters.meta import MetaAdapter

def test_normalize_and_hash():
    a = "Our best-selling corrector — 50% off"
    b = "  OUR best-selling   corrector 🔥— 50% off https://x.co/z "
    assert normalize_body(a) == normalize_body(b)
    assert creative_hash(a, "p1") == creative_hash(b, "p1") != creative_hash(a, "p2")

def test_fixture_groups_and_fetch():
    ad = MetaAdapter()
    res = asyncio.run(ad.search_ads("demo"))
    hashes = [a.creative_hash for a, _ in res]
    assert hashes[0] == hashes[1] != hashes[2]
    got = asyncio.run(ad.fetch_ad("1234567890123458"))
    assert got and got[0].eu_total_reach is None
