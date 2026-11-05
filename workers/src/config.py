import os
from dataclasses import dataclass, field
from dotenv import load_dotenv

load_dotenv()

def _f(k, d): return float(os.getenv(k, d))

@dataclass(frozen=True)
class ScoreWeights:
    """Pesos v1 (CTO). conversion_est=longevidad, sales_est=duplicados+países, engagement."""
    conversion_est: float = field(default_factory=lambda: _f("SCORE_W_CONVERSION", 0.5))
    sales_est: float = field(default_factory=lambda: _f("SCORE_W_SALES", 0.3))
    engagement: float = field(default_factory=lambda: _f("SCORE_W_ENGAGEMENT", 0.2))

@dataclass(frozen=True)
class Settings:
    database_url: str = os.getenv("DATABASE_URL", "")
    service_role_key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    meta_access_token: str = os.getenv("META_ACCESS_TOKEN", "")
    meta_api_version: str = os.getenv("META_API_VERSION", "v21.0")
    proxy_urls: tuple = tuple(p.strip() for p in os.getenv("PROXY_URL", "").split(",") if p.strip())
    worker_concurrency: int = int(os.getenv("WORKER_CONCURRENCY", 4))
    default_countries: tuple = tuple(c.strip().upper() for c in os.getenv("DEFAULT_COUNTRIES", "ES,GB,FR,DE,IT").split(",") if c.strip())
    ads_per_query: int = int(os.getenv("ADS_PER_QUERY", 200))
    dry_run: bool = os.getenv("DRY_RUN", "1") == "1"
    weights: ScoreWeights = field(default_factory=ScoreWeights)
    # Normalización (cap): valores >= cap puntúan 1.0
    cap_days_active: int = 60
    cap_variants: int = 20
    cap_countries: int = 10
    cap_reach: int = 1_000_000  # escala log10

settings = Settings()
