"""Acceso Postgres (Supabase) con service role / DATABASE_URL directo. Cola sin Redis."""
import json
from typing import Optional
import psycopg
from psycopg.rows import dict_row
from .config import settings
from .models import Ad, Snapshot, ScrapeJob, AdScore

def connect():
    return psycopg.connect(settings.database_url, row_factory=dict_row, autocommit=False)

CLAIM_SQL = """
UPDATE scrape_jobs SET status='running', attempts=attempts+1, locked_at=now(), locked_by=%(w)s
WHERE id = (SELECT id FROM scrape_jobs
            WHERE status='pending' AND run_after <= now()
            ORDER BY priority DESC, created_at
            FOR UPDATE SKIP LOCKED LIMIT 1)
RETURNING id, platform, query, countries, niche, limit_ads, status, attempts, last_error;
"""

def claim_job(conn, worker_id: str) -> Optional[ScrapeJob]:
    with conn.cursor() as cur:
        cur.execute(CLAIM_SQL, {"w": worker_id}); row = cur.fetchone()
    conn.commit()
    return ScrapeJob(**row) if row else None

def enqueue(conn, query, countries=None, niche=None, limit_ads=200):
    with conn.cursor() as cur:
        cur.execute("INSERT INTO scrape_jobs(query,countries,niche,limit_ads) VALUES (%s,%s,%s,%s) RETURNING id",
                    (query, list(countries or settings.default_countries), niche, limit_ads)); jid = cur.fetchone()["id"]
    conn.commit(); return jid

def upsert_ad(cur, a: Ad) -> int:
    cur.execute("""
    INSERT INTO ads(platform,ad_archive_id,page_id,advertiser,start_date,first_seen,last_seen,is_active,days_active,
      body,title,cta,creative_hash,eu_total_reach,media_urls,landing_url,landing_domain,countries,variants_count,niche,format,raw)
    VALUES (%(platform)s,%(ad_archive_id)s,%(page_id)s,%(advertiser)s,%(start_date)s,%(first_seen)s,%(last_seen)s,
      %(is_active)s,%(days_active)s,%(body)s,%(title)s,%(cta)s,%(creative_hash)s,%(eu_total_reach)s,%(media_urls)s,%(landing_url)s,%(landing_domain)s,
      %(countries)s,%(variants_count)s,%(niche)s,%(format)s,%(raw)s)
    ON CONFLICT (platform, ad_archive_id) DO UPDATE SET last_seen=EXCLUDED.last_seen, is_active=EXCLUDED.is_active,
      days_active=EXCLUDED.days_active, creative_hash=EXCLUDED.creative_hash, eu_total_reach=EXCLUDED.eu_total_reach, body=EXCLUDED.body, countries=EXCLUDED.countries,
      media_urls=EXCLUDED.media_urls,
      niche=COALESCE(EXCLUDED.niche, ads.niche), format=COALESCE(EXCLUDED.format, ads.format), raw=EXCLUDED.raw, updated_at=now()
    RETURNING id""", {**a.model_dump(), "raw": json.dumps(a.raw, default=str)})
    return cur.fetchone()["id"]

def refresh_advertisers(cur, page_ids) -> int:
    """Recalcula public.advertisers para los page_id dados (misma transacción que el upsert de ads)."""
    ids = sorted({p for p in page_ids if p})
    if not ids:
        return 0
    cur.execute("SELECT public.refresh_advertisers(%s::text[]) AS n", (ids,))
    row = cur.fetchone()
    return (row or {}).get("n", 0) or 0

def insert_snapshot(cur, ad_id: int, s: Snapshot):
    cur.execute("""INSERT INTO ad_snapshots(ad_id,captured_at,is_active,days_active,variants_count,likes,comments,shares,eu_total_reach,metrics)
                   VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                (ad_id, s.captured_at, s.is_active, s.days_active, s.variants_count, s.likes, s.comments, s.shares, s.eu_total_reach, json.dumps(s.metrics)))

def upsert_score(cur, ad_id: int, sc: AdScore):
    cur.execute("""INSERT INTO ad_scores(ad_id,version,conversion_est,sales_est,engagement,score_total,weights_used,explanation)
                   VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                   ON CONFLICT (ad_id,version) DO UPDATE SET conversion_est=EXCLUDED.conversion_est, sales_est=EXCLUDED.sales_est,
                   engagement=EXCLUDED.engagement, score_total=EXCLUDED.score_total, weights_used=EXCLUDED.weights_used,
                   explanation=EXCLUDED.explanation, computed_at=now()""",
                (ad_id, sc.version, sc.conversion_est, sc.sales_est, sc.engagement, sc.score_total,
                 json.dumps(sc.weights_used), json.dumps(sc.explanation)))

def mark_done(conn, job_id, n_ads):
    with conn.cursor() as cur:
        cur.execute("UPDATE scrape_jobs SET status='done', ads_found=%s, finished_at=now(), locked_at=NULL WHERE id=%s", (n_ads, job_id))
    conn.commit()

def mark_failed(conn, job_id, err, max_attempts=5):
    with conn.cursor() as cur:
        cur.execute("""UPDATE scrape_jobs SET last_error=%s, locked_at=NULL,
            status = CASE WHEN attempts >= %s THEN 'failed' ELSE 'pending' END,
            run_after = now() + make_interval(secs => least(3600, 30 * power(2, attempts)))
            WHERE id=%s""", (err[:2000], max_attempts, job_id))
    conn.commit()

def requeue_stale_jobs(conn, minutes: int = 15) -> int:
    """Reencola jobs 'running' cuyo worker murió (locked_at más viejo que `minutes`). Devuelve nº reencolados."""
    with conn.cursor() as cur:
        cur.execute("""UPDATE scrape_jobs SET status='pending', locked_at=NULL, locked_by=NULL
                       WHERE status='running' AND locked_at < now() - make_interval(mins => %s)""", (minutes,))
        n = cur.rowcount
    conn.commit()
    return n
