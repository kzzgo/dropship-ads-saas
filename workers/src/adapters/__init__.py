from .base import PlatformAdapter
from .meta import MetaAdapter
from .stub import StubAdapter
ADAPTERS = {"meta": MetaAdapter}

def get_adapter(platform: str) -> PlatformAdapter:
    """meta → MetaAdapter; cualquier otra plataforma → StubAdapter (próximamente)."""
    return MetaAdapter() if platform == "meta" else StubAdapter(platform)
