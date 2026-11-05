import os
import pytest
from src import db

class FakeCur:
    rowcount = 2
    def __init__(self): self.calls = []
    def __enter__(self): return self
    def __exit__(self, *a): pass
    def execute(self, sql, params=None): self.calls.append((sql, params))

class FakeConn:
    def __init__(self): self.cur = FakeCur(); self.committed = False
    def cursor(self): return self.cur
    def commit(self): self.committed = True

def test_requeue_mock():
    c = FakeConn()
    assert db.requeue_stale_jobs(c, 15) == 2
    sql, params = c.cur.calls[0]
    assert "status='pending'" in sql and "status='running'" in sql and params == (15,) and c.committed

@pytest.mark.skipif(not os.getenv("DATABASE_URL"), reason="requiere DATABASE_URL")
def test_requeue_postgres():
    conn = db.connect()
    try:
        jid = db.enqueue(conn, "zombie-test")
        with conn.cursor() as cur:
            cur.execute("UPDATE scrape_jobs SET status='running', locked_at=now()-interval '1 hour' WHERE id=%s", (jid,))
        conn.commit()
        assert db.requeue_stale_jobs(conn, 15) >= 1
        with conn.cursor() as cur:
            cur.execute("SELECT status FROM scrape_jobs WHERE id=%s", (jid,)); assert cur.fetchone()["status"] == "pending"
            cur.execute("DELETE FROM scrape_jobs WHERE id=%s", (jid,))
        conn.commit()
    finally:
        conn.close()
