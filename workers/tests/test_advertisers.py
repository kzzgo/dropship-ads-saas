from src import db

class Cur:
    def __init__(self, row=None): self.calls = []; self.row = row
    def execute(self, sql, params=None): self.calls.append((sql, params))
    def fetchone(self): return self.row

def test_refresh_passes_unique_sorted_page_ids():
    c = Cur({"n": 2})
    assert db.refresh_advertisers(c, ["b", "a", "b", None, ""]) == 2
    sql, params = c.calls[0]
    assert "public.refresh_advertisers" in sql and params == (["a", "b"],)

def test_refresh_noop_without_ids():
    c = Cur()
    assert db.refresh_advertisers(c, []) == 0 and not c.calls

def test_process_refreshes_after_upsert(monkeypatch):
    import asyncio
    from src import worker
    from src.models import Ad, Snapshot
    seen = {}
    class Conn:
        def cursor(self): return self
        def __enter__(self): return self
        def __exit__(self, *a): pass
        def commit(self): seen["commit"] = True
    class Job: platform="meta"; countries=["ES"]; query="q"; limit_ads=1; niche=None
    class A:
        async def search_ads(self, *a, **k): return [(type("AdX", (), {"page_id": "p1", "creative_hash": None, "variants_count": 1})(), type("S", (), {"engagement": None, "variants_count": 1})())]
    monkeypatch.setattr(worker, "get_adapter", lambda p: A())
    monkeypatch.setattr(db, "upsert_ad", lambda cur, a: 1)
    monkeypatch.setattr(db, "insert_snapshot", lambda *a: None)
    monkeypatch.setattr(db, "upsert_score", lambda *a: None)
    monkeypatch.setattr(worker, "score_v1", lambda *a: None)
    import src.variants as v
    monkeypatch.setattr(v, "update_variants", lambda *a: {})
    monkeypatch.setattr(db, "refresh_advertisers", lambda cur, ids: seen.setdefault("ids", ids))
    assert asyncio.run(worker.process(Conn(), Job())) == 1
    assert seen["ids"] == ["p1"] and seen["commit"]
