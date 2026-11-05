"""Carga los fixtures (fixtures/sample_ad.json) en una BD con DATABASE_URL, con el mismo
pipeline que el worker (upsert ads + snapshot + variantes + score v1).

Uso: DATABASE_URL=postgresql://... python -m src.load_fixtures [--allow-remote]

Pensado para BD local/efímera. Se niega a correr contra hosts *.supabase.co / *.pooler.supabase.com
salvo --allow-remote (nunca contra staging/prod sin acuerdo del CTO)."""
import asyncio, os, sys

os.environ["DRY_RUN"] = "1"  # MetaAdapter lee el fixture en vez de la Graph API (antes de cargar config)
from types import SimpleNamespace
from urllib.parse import urlparse
from .config import settings

REMOTE_HINTS = ("supabase.co", "supabase.com")

def _guard(url: str) -> None:
    if not url:
        sys.exit("Falta DATABASE_URL")
    host = urlparse(url).hostname or ""
    if any(h in host for h in REMOTE_HINTS) and "--allow-remote" not in sys.argv:
        sys.exit(f"Host remoto ({host}): usa --allow-remote si de verdad quieres cargar fixtures ahí")

async def main() -> None:
    _guard(settings.database_url)
    assert settings.dry_run
    from . import db
    from .worker import process
    job = SimpleNamespace(platform="meta", query="fixtures", countries=None, limit_ads=settings.ads_per_query)
    conn = db.connect()
    try:
        n = await process(conn, job)
        print(f"fixtures cargados: {n} ads")
    finally:
        conn.close()

if __name__ == "__main__":
    asyncio.run(main())
