import asyncio
from dataclasses import replace
import pytest
from src.adapters.meta import MetaAdapter
from src.config import settings

BASE = {"id": "1", "page_id": "p", "page_name": "P", "ad_delivery_start_time": "2026-09-20"}

def norm(extra=None, niche=None, media_type=None):
    a = MetaAdapter()
    ad, _ = a._normalize({**BASE, **(extra or {})}, ["ES"], niche=niche, media_type=media_type)
    return ad

def test_video_from_media_urls():
    assert norm({"media_urls": ["https://x.com/a.mp4"]}).format == "video"

def test_image_from_media_urls():
    assert norm({"media_urls": ["https://x.com/a.jpg"]}).format == "image"

def test_carousel_from_cards_or_images():
    assert norm({"cards": [{}, {}]}).format == "carousel"
    assert norm({"images": ["a", "b"]}).format == "carousel"
    assert norm({"media_urls": ["https://x.com/a.jpg", "https://x.com/b.jpg"]}).format == "carousel"

def test_video_field():
    assert norm({"videos": ["v"]}).format == "video"

def test_snapshot_url_is_not_a_signal():
    assert norm({"ad_snapshot_url": "https://fb.com/snap"}).format is None

def test_media_type_fallback():
    snap = {"ad_snapshot_url": "https://fb.com/snap"}
    assert norm(snap, media_type="VIDEO").format == "video"
    assert norm(snap, media_type="IMAGE").format == "image"

def test_creative_signal_beats_media_type():
    assert norm({"media_urls": ["https://x.com/a.jpg"]}, media_type="VIDEO").format == "image"

def test_no_signal_is_null():
    assert norm().format is None

def test_niche_from_job():
    assert norm(niche="pets").niche == "pets"
    assert norm().niche is None

def test_search_ads_dry_run_fills_niche_and_format():
    res = asyncio.run(MetaAdapter(s=replace(settings, dry_run=True)).search_ads("demo", None, 10, niche="health"))
    assert res and all(ad.niche == "health" for ad, _ in res)
    assert all(ad.format == "video" for ad, _ in res)  # el fixture trae un .mp4
