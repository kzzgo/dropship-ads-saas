"""Loop: claim job → adapter → upsert ads/snapshots → score → done/fail.
Uso: python -m src.worker [--once] [--dry]   (--dry: sin DB, imprime resultados del fixture)"""
import asyncio, os, socket, sys
from .config import settings
from .adapters import get_adapter
from .scoring import score_v1
from .variants import group_sizes

WORKER_ID = f"{socket.gethostname()}-{os.getpid()}"

async def process(conn, job):
    from . import db
    adapter = get_adapter(job.platform)
    countries = job.countries or list(settings.default_countries)
    results = await adapter.search_ads(job.query, countries, job.limit_ads, niche=job.niche)
    from .variants import update_variants
    with conn.cursor() as cur:
        ids = []
        for ad, snap in results:
            ad_id = db.upsert_ad(cur, ad); ids.append(ad_id)
            db.insert_snapshot(cur, ad_id, snap)
        # post-ingest: variantes por creative_hash, luego scoring con el valor real
        variants = update_variants(cur, job.platform, [a.creative_hash for a, _ in results])
        for ad_id, (ad, snap) in zip(ids, results):
            ad.variants_count = variants.get(ad_id, ad.variants_count)
            snap.variants_count = ad.variants_count
            db.upsert_score(cur, ad_id, score_v1(ad, snap.engagement))
        # contadores de anunciantes (incluye ads desactivados: is_active se actualiza en upsert_ad)
        db.refresh_advertisers(cur, [a.page_id for a, _ in results])
    conn.commit()
    return len(results)

async def run(once=False):
    from . import db
    conn = db.connect()
    while True:
        job = db.claim_job(conn, WORKER_ID)
        if not job:
            if once: break
            await asyncio.sleep(5); continue
        try:
            n = await process(conn, job); db.mark_done(conn, job.id, n)
            print(f"job {job.id} ok: {n} ads")
        except Exception as e:
            conn.rollback(); db.mark_failed(conn, job.id, repr(e)); print(f"job {job.id} fail: {e!r}")
        if once: break

async def dry():
    results = await get_adapter("meta").search_ads("demo", None, settings.ads_per_query)
    sizes = group_sizes(a for a, _ in results)  # misma lógica de grupos, en memoria
    for ad, snap in results:
        ad.variants_count = sizes[ad.creative_hash]
        print(f"[{ad.creative_hash[:10]} variants={ad.variants_count}]",ad.ad_archive_id, ad.advertiser, score_v1(ad, snap.engagement).model_dump_json(indent=2))

if __name__ == "__main__":
    asyncio.run(dry() if "--dry" in sys.argv else run(once="--once" in sys.argv))
