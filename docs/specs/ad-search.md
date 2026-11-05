# Spec — Buscador de ads ganadores

## Alcance MVP
- **Única fuente: Meta Graph API `ads_archive` (Ad Library API).** Para anuncios comerciales solo cubre **UE/UK** (transparencia DSA).
- **Sin scraping web propio.** TikTok Creative Center y países fuera de UE/UK → interfaz `PlatformAdapter` con **`StubAdapter`** (devuelve `[]` + aviso "próximamente").
- Fase 2 (post-MVP): adapter de proveedor tercero (Apify / SearchAPI) **pendiente de revisión legal y de coste**.
- Países por defecto: **ES, GB, FR, DE, IT**. Topes: **60 días** de antigüedad máx. en el filtro, **20 variantes** por grupo, **10 países** por búsqueda.

## User stories
1. Como dropshipper busco por keyword/nicho y países y veo ads ordenados por "winning score".
2. Filtro por días activos, nº de variantes, solo activos.
3. Abro un ad: creatividad, copy, landing, países, histórico (snapshots).
4. Guardo un ad en una colección.
5. Desde un ad guardado lanzo el generador IA (ver ai-generator.md).

## Métricas "winning" (worker `scoring.py`, v1)
| Señal | Cálculo | Fuente |
|---|---|---|
| Días activos | `today - ad_delivery_start_time` (si sigue activo) | `ads.days_active` |
| Variantes | agrupación **post-ingest** por `hash(body normalizado) + page_id` → `ads.creative_hash`; `variants_count` = nº de ads del grupo (tope 20) | `variants.py` |
| Engagement (proxy) | `eu_total_reach` → `log10`, tope 1M; si no existe, su peso se reparte | `ads.eu_total_reach` |
Score normalizado 0–100 en `ad_scores (version, score_total)`. La API **no** da likes/comentarios ni spend comercial.

## Endpoints (Next API routes) — por implementar
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/ads/search` | `{q, countries[]≤10, min_days, min_variants, active_only, page}` → resultados de BD si frescos (<24 h); si no, inserta `scrape_jobs` y devuelve `{job_id}` |
| GET | `/api/jobs/:id` | estado del job (`pending/running/done/failed`, `ads_found`) |
| GET | `/api/ads/:id` | detalle + snapshots |
| POST/DELETE | `/api/saved-ads` | guardar/quitar (gating `saved_ads_max`) |
| GET/POST | `/api/collections` | CRUD colecciones |

## Llamada real a Meta (verificada en docs públicas; parámetros exactos **por verificar** en la versión usada)
`GET https://graph.facebook.com/v21.0/ads_archive?search_terms=...&ad_reached_countries=['ES','FR']&ad_active_status=ALL&ad_type=ALL&fields=id,page_id,page_name,ad_creative_bodies,ad_creative_link_titles,ad_creative_link_captions,ad_delivery_start_time,ad_delivery_stop_time,ad_snapshot_url,publisher_platforms,eu_total_reach&limit=100&access_token=...`
Paginación por `paging.next`. Requiere cuenta Meta con **identidad verificada** y acceso a la Ad Library API.

## Tablas
`ads`, `ad_snapshots`, `ad_scores`, `scrape_jobs`, `collections`, `saved_ads`, `usage_counters`, `plan_limits` (migraciones 0002 y 0005).

## Jobs
- `scrape_jobs` (claim con `FOR UPDATE SKIP LOCKED`), `countries` vacío ⇒ `DEFAULT_COUNTRIES`.
- Cron diario: refrescar ads guardados/top (nuevo snapshot, recalcular score). Reencolar `running` con `locked_at` > 15 min.

## Errores
| Caso | Comportamiento |
|---|---|
| Rate limit Graph (códigos 4/17/613) | backoff exponencial, `run_after` futuro, máx 5 intentos |
| Token Ad Library inválido/caducado | job `failed`, alerta interna; UI: "fuente temporalmente no disponible" |
| País fuera de UE/UK | 400 con mensaje "solo UE/UK en esta versión" |
| Plataforma TikTok | `StubAdapter` → lista vacía + banner |
| Cuota del plan agotada | 402 `{code:"quota_exceeded"}` |

## Criterios de aceptación
- [ ] Búsqueda "posture corrector" en ES,FR devuelve ≥50 ads con score en <60 s (primera vez) y <1 s (caché).
- [ ] Variantes agrupadas: mismo body normalizado + page_id ⇒ mismo `creative_hash`.
- [ ] Ningún código del MVP hace scraping HTML de facebook.com/tiktok.com.
- [ ] Usuario free bloqueado tras 20 búsquedas/día.
- [ ] TikTok aparece como "próximamente".
