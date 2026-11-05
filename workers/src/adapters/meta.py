"""Meta Ad Library: SOLO API oficial /ads_archive (cobertura UE/UK) en el MVP.
Fase 2 (sin código): scraping propio / proveedores terceros / hash de imagen.

Campos pedidos a ads_archive (FIELDS): id (=ad_archive_id), page_id, page_name, ad_delivery_start_time,
ad_delivery_stop_time, ad_creative_bodies, ad_creative_link_titles, ad_creative_link_captions,
ad_creative_link_descriptions, ad_snapshot_url, publisher_platforms, languages, target_locations,
eu_total_reach (proxy engagement, solo UE/UK).
Nota: la API no expone CTA, landing_url ni media urls directas → quedan None/[] (snapshot_url en media_urls).
"""
import asyncio, json, re
from datetime import datetime, date, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import urlparse
import httpx
from .base import PlatformAdapter
from ..config import settings
from ..models import Ad, Snapshot
from ..proxies import ProxyPool, backoff_delay
from ..variants import creative_hash

VIDEO_RE = re.compile(r"\.(mp4|mov|webm|m3u8)(\?|$)", re.I)
FIXTURE = Path(__file__).resolve().parents[2] / "fixtures" / "sample_ad.json"
FIELDS = ("id,page_id,page_name,ad_delivery_start_time,ad_delivery_stop_time,ad_creative_bodies,"
          "ad_creative_link_titles,ad_creative_link_captions,ad_creative_link_descriptions,ad_snapshot_url,"
          "publisher_platforms,languages,target_locations,eu_total_reach")

class MetaAdapter(PlatformAdapter):
    platform = "meta"

    def __init__(self, pool: Optional[ProxyPool] = None, s=settings):
        self.s, self.pool = s, pool or ProxyPool()

    @property
    def base(self): return f"https://graph.facebook.com/{self.s.meta_api_version}"

    def _countries(self, countries) -> list[str]:
        if isinstance(countries, str): countries = countries.split(",")
        return [c.strip().upper() for c in (countries or self.s.default_countries) if c.strip()]

    def _fixture(self) -> list[dict]:
        return json.loads(FIXTURE.read_text())["data"]

    async def _paginate(self, params: dict, limit: int) -> list[dict]:
        out, url = [], f"{self.base}/ads_archive"
        params = {**params, "fields": FIELDS, "limit": 100, "access_token": self.s.meta_access_token}
        while url and len(out) < limit:
            data = await self._get(url, params)
            out += data.get("data", [])
            url, params = data.get("paging", {}).get("next"), None  # 'next' ya incluye params
        return out[:limit]

    async def search_ads(self, query, countries=None, limit=200, niche: Optional[str] = None,
                         media_type: Optional[str] = None):
        """`niche` = scrape_jobs.niche; `media_type` (IMAGE|VIDEO) = filtro de la búsqueda, si el job lo fijó."""
        cs = self._countries(countries)
        mt = media_type.upper() if media_type and media_type.upper() in ("IMAGE", "VIDEO") else None
        params = {"search_terms": query, "ad_reached_countries": json.dumps(cs),
                  "ad_active_status": "ALL", "ad_type": "ALL"}
        if mt: params["media_type"] = mt
        rows = self._fixture() if self.s.dry_run else await self._paginate(params, limit)
        return [self._normalize(r, cs, niche=niche, media_type=mt) for r in rows[:limit]]

    async def fetch_ad(self, ad_archive_id, page_id: Optional[str] = None, countries=None):
        """ads_archive no tiene filtro por id. Estrategia:
        1) GET /{ad_archive_id}?fields=FIELDS (nodo ArchivedAd; no garantizado para todos los tokens/ads).
        2) Workaround: re-search con search_page_ids=[page_id] (+ países) y filtrar por id.
        Sin page_id y con (1) fallido → None."""
        cs = self._countries(countries)
        if self.s.dry_run:
            r = next((r for r in self._fixture() if str(r["id"]) == str(ad_archive_id)), None)
            return self._normalize(r, cs) if r else None
        try:
            r = await self._get(f"{self.base}/{ad_archive_id}",
                                {"fields": FIELDS, "access_token": self.s.meta_access_token}, max_attempts=2)
            if r.get("id"): return self._normalize(r, cs)
        except httpx.HTTPError:
            pass
        if not page_id: return None
        rows = await self._paginate({"search_page_ids": json.dumps([page_id]), "search_terms": "''",
                                     "ad_reached_countries": json.dumps(cs), "ad_active_status": "ALL"}, 2000)
        r = next((r for r in rows if str(r["id"]) == str(ad_archive_id)), None)
        return self._normalize(r, cs) if r else None

    async def _get(self, url, params, max_attempts=5):
        for attempt in range(max_attempts):
            proxy = self.pool.next()
            async with self.pool.semaphore:
                try:
                    async with httpx.AsyncClient(proxy=proxy, timeout=30) as c:
                        r = await c.get(url, params=params)
                    if r.status_code in (429, 500, 502, 503):
                        raise httpx.HTTPStatusError("retry", request=r.request, response=r)
                    r.raise_for_status(); return r.json()
                except httpx.HTTPError:
                    self.pool.report_failure(proxy)
                    if attempt == max_attempts - 1: raise
            await asyncio.sleep(backoff_delay(attempt))

    @staticmethod
    def _format(r: dict, media: list[str], media_type: Optional[str]) -> Optional[str]:
        """carousel (>1 card/imagen) > video > image según señales del creative; si no hay, media_type de la
        búsqueda; si tampoco, None (no se inventa). El snapshot_url (página HTML) no cuenta como señal."""
        cards = r.get("cards") if isinstance(r.get("cards"), list) else []
        images = r.get("images") if isinstance(r.get("images"), list) else []
        videos = r.get("videos") if isinstance(r.get("videos"), list) else []
        direct = [] if media == [r.get("ad_snapshot_url")] else media
        vid_urls = [u for u in direct if VIDEO_RE.search(u)]
        img_urls = [u for u in direct if u not in vid_urls]
        n_imgs = len(images) + len(img_urls)
        if len(cards) > 1 or n_imgs > 1:
            return "carousel"
        if videos or vid_urls:
            return "video"
        if images or img_urls or len(cards) == 1:
            return "image"
        return {"IMAGE": "image", "VIDEO": "video"}.get(media_type or "")

    def _normalize(self, r: dict, countries: list[str], niche: Optional[str] = None,
                   media_type: Optional[str] = None) -> tuple[Ad, Snapshot]:
        now = datetime.now(timezone.utc)
        start = date.fromisoformat(r["ad_delivery_start_time"][:10]) if r.get("ad_delivery_start_time") else None
        stop = r.get("ad_delivery_stop_time")
        end = date.fromisoformat(stop[:10]) if stop else now.date()
        days = (end - start).days + 1 if start else 0
        body = (r.get("ad_creative_bodies") or [None])[0]
        page_id = str(r.get("page_id", ""))
        locs = [l.get("name") for l in r.get("target_locations") or [] if l.get("name")]
        landing = r.get("landing_url")  # no viene de la API; solo fixtures/fase 2
        reach = r.get("eu_total_reach")
        media = r.get("media_urls") or ([r["ad_snapshot_url"]] if r.get("ad_snapshot_url") else [])
        ad = Ad(ad_archive_id=str(r["id"]), page_id=page_id, advertiser=r.get("page_name"),
                start_date=start, first_seen=now, last_seen=now, is_active=stop is None, days_active=days,
                body=body, title=(r.get("ad_creative_link_titles") or [None])[0], cta=r.get("cta_text"),
                media_urls=media, landing_url=landing, landing_domain=urlparse(landing).netloc if landing else None,
                countries=locs or countries, creative_hash=creative_hash(body, page_id),
                variants_count=1, eu_total_reach=reach, niche=niche,
                format=self._format(r, media, media_type), raw=r)
        snap = Snapshot(ad_archive_id=ad.ad_archive_id, captured_at=now, is_active=ad.is_active,
                        days_active=days, eu_total_reach=reach)
        return ad, snap
