from abc import ABC, abstractmethod
from typing import Optional
from ..models import Ad, Snapshot

class PlatformAdapter(ABC):
    platform: str

    @abstractmethod
    async def search_ads(self, query: str, country: Optional[str], limit: int, niche: Optional[str] = None) -> list[tuple[Ad, Snapshot]]: ...

    @abstractmethod
    async def fetch_ad(self, ad_archive_id: str) -> Optional[tuple[Ad, Snapshot]]: ...
