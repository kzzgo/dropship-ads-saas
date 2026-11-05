"""StubAdapter: plataformas no-meta sin red (recuperado tras borrado accidental en saas-mvp)."""
import asyncio
import logging
import pytest

from src.adapters import get_adapter
from src.adapters.stub import StubAdapter


def test_get_adapter_meta_is_not_stub():
    a = get_adapter("meta")
    assert a.__class__.__name__ == "MetaAdapter"
    assert not isinstance(a, StubAdapter)


@pytest.mark.parametrize("platform", ["tiktok", "google", "unknown"])
def test_get_adapter_non_meta_is_stub(platform):
    a = get_adapter(platform)
    assert isinstance(a, StubAdapter)
    assert a.platform == platform


def test_stub_search_and_fetch_empty(caplog):
    stub = StubAdapter("tiktok")
    with caplog.at_level(logging.WARNING):
        results = asyncio.run(stub.search_ads("sneakers", "ES", 10))
        one = asyncio.run(stub.fetch_ad("123"))
    assert results == []
    assert one is None
    assert any("próximamente" in r.message.lower() or "proximamente" in r.message.lower() for r in caplog.records)
