import asyncio, itertools, random
from typing import Optional
from .config import settings

class ProxyPool:
    """Rotación round-robin desde PROXY_URL (coma-separado). Sin proxies → conexión directa."""
    def __init__(self, urls=None, concurrency: int = None):
        self.urls = list(urls if urls is not None else settings.proxy_urls)
        self._cycle = itertools.cycle(self.urls) if self.urls else None
        self.semaphore = asyncio.Semaphore(concurrency or settings.worker_concurrency)
        self.failures: dict[str, int] = {}

    def next(self) -> Optional[str]:
        return next(self._cycle) if self._cycle else None

    def report_failure(self, url: Optional[str]):
        if url: self.failures[url] = self.failures.get(url, 0) + 1

def backoff_delay(attempt: int, base: float = 1.0, cap: float = 60.0) -> float:
    """Backoff exponencial con jitter completo."""
    return random.uniform(0, min(cap, base * 2 ** attempt))
