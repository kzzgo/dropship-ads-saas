"""Detección de variantes/duplicados por texto (post-ingest). Hash de imagen: fase 2."""
import hashlib, re, unicodedata
from typing import Optional

_URL = re.compile(r"https?://\S+|www\.\S+")

def normalize_body(body: Optional[str]) -> str:
    s = _URL.sub("", (body or "").lower())
    # quita emojis/símbolos (categorías So/Sk/Cs/Co) y caracteres de control
    s = "".join(c for c in s if unicodedata.category(c)[0] not in ("S", "C"))
    return re.sub(r"\s+", "", s)

def creative_hash(body: Optional[str], page_id: str) -> str:
    return hashlib.sha256(f"{normalize_body(body)}|{page_id}".encode()).hexdigest()

def group_sizes(ads) -> dict[str, int]:
    """ads: iterable de Ad con creative_hash. Devuelve {hash: tamaño} (uso en dry-run/tests)."""
    out: dict[str, int] = {}
    for a in ads: out[a.creative_hash] = out.get(a.creative_hash, 0) + 1
    return out

UPDATE_VARIANTS_SQL = """
WITH g AS (
  SELECT creative_hash, count(*)::int AS n FROM ads
  WHERE platform = %(platform)s AND creative_hash = ANY(%(hashes)s)
  GROUP BY creative_hash)
UPDATE ads a SET variants_count = g.n, updated_at = now()
FROM g WHERE a.platform = %(platform)s AND a.creative_hash = g.creative_hash
RETURNING a.id, a.variants_count;
"""

def update_variants(cur, platform: str, hashes: list[str]) -> dict[int, int]:
    """Agrupa por creative_hash (sobre toda la tabla, no solo el job) y escribe variants_count."""
    if not hashes: return {}
    cur.execute(UPDATE_VARIANTS_SQL, {"platform": platform, "hashes": list(set(hashes))})
    return {r["id"]: r["variants_count"] for r in cur.fetchall()}
