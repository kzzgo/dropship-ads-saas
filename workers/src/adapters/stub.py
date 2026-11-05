"""Adapter placeholder para plataformas aún no soportadas (TikTok/Google). Sin red."""
import logging
from typing import Optional
from ..models import Ad, Snapshot
from .base import PlatformAdapter

log = logging.getLogger(__name__)

class StubAdapter(PlatformAdapter):
    def __init__(self, platform: str = "stub"):
        self.platform = platform

    async def search_ads(self, query, country, limit, niche=None) -> list[tuple[Ad, Snapshot]]:
        log.warning("Plataforma '%s' próximamente: sin resultados", self.platform)
        return []

    async def fetch_ad(self, ad_archive_id: str) -> Optional[tuple[Ad, Snapshot]]:
        log.warning("Plataforma '%s' próximamente: fetch_ad no disponible", self.platform)
        return None
