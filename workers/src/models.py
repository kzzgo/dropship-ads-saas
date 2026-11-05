from datetime import datetime, date
from typing import Literal, Optional
from pydantic import BaseModel, Field

Platform = Literal["meta"]  # tiktok/google: fase 2
JobStatus = Literal["pending", "running", "done", "failed"]

class Ad(BaseModel):
    platform: Platform = "meta"
    ad_archive_id: str
    page_id: str
    advertiser: Optional[str] = None
    start_date: Optional[date] = None
    first_seen: Optional[datetime] = None
    last_seen: Optional[datetime] = None
    is_active: bool = True
    days_active: int = 0
    body: Optional[str] = None
    title: Optional[str] = None
    cta: Optional[str] = None
    media_urls: list[str] = Field(default_factory=list)
    landing_url: Optional[str] = None
    landing_domain: Optional[str] = None
    countries: list[str] = Field(default_factory=list)
    creative_hash: Optional[str] = None
    variants_count: int = 1  # recalculado post-ingest por creative_hash
    eu_total_reach: Optional[int] = None
    niche: Optional[str] = None  # = scrape_jobs.niche del job que lo encontró
    format: Optional[Literal["image", "video", "carousel"]] = None  # null si no se sabe
    raw: dict = Field(default_factory=dict)

class Snapshot(BaseModel):
    ad_archive_id: str
    platform: Platform = "meta"
    captured_at: datetime
    is_active: bool
    days_active: int
    variants_count: int = 1
    likes: Optional[int] = None
    comments: Optional[int] = None
    shares: Optional[int] = None
    eu_total_reach: Optional[int] = None  # proxy de engagement (ads_archive)
    metrics: dict = Field(default_factory=dict)

    @property
    def engagement(self) -> Optional[int]:
        """MVP: eu_total_reach como proxy de engagement."""
        return self.eu_total_reach

class ScrapeJob(BaseModel):
    id: int
    platform: Platform = "meta"
    query: str
    countries: list[str] = Field(default_factory=list)  # vacío ⇒ DEFAULT_COUNTRIES
    niche: Optional[str] = None
    limit_ads: int = 200
    status: JobStatus = "pending"
    attempts: int = 0
    last_error: Optional[str] = None

class AdScore(BaseModel):
    ad_archive_id: str
    platform: Platform = "meta"
    conversion_est: float  # longevidad 0-1 (proxy, no conversión real)
    sales_est: float       # duplicados + países 0-1 (proxy, no ventas reales)
    engagement: Optional[float]
    score_total: float  # 0-100 (CONTRACTS)
    weights_used: dict
    explanation: dict
    version: str = "v1"
