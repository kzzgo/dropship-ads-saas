# Arquitectura

## Componentes
```mermaid
flowchart LR
  U[Usuario] --> W[Next.js App Router<br/>Vercel]
  W -->|supabase-js + RLS| DB[(Supabase Postgres)]
  W -->|service_role en API routes| DB
  W --> ST[(Supabase Storage<br/>bucket generations)]
  W -->|Checkout / Portal| S[Stripe]
  S -->|webhook firmado| W
  W -->|OAuth| SH[Shopify Admin API]
  W -->|OAuth| MA[Meta Marketing API]
  W -->|OAuth| TA[TikTok Business API]
  W -->|tool calling| C[Claude API<br/>key del usuario o nuestra]
  W -->|createTask / recordInfo<br/>key del usuario| K[kie.ai]
  DB <-->|claim_job SKIP LOCKED| PW[Worker Python<br/>Railway/Fly]
  PW --> AL[Meta Ad Library API<br/>ads_archive UE/UK]
  PW -.->|PlatformAdapter stub<br/>fase 2| TP[Apify / SearchAPI]
  PW --> SH & MA & TA
  SH -->|webhooks orders/create, app/uninstalled| W
```

## Flujos clave
1. **Búsqueda de ads:** UI (Server Components) lee el catálogo `ads` / `ad_scores` / snapshots **directo con supabase-js + RLS** (sin `/api/ads/search`). La ingesta la hace el worker: claim de `scrape_jobs` → `ads_archive` → upsert `advertisers/ads/ad_snapshots`, variantes y `winning_score`. Los jobs los crea/gestiona el worker (cola Postgres); no hay `GET /api/jobs/:id` en la app.
2. **ROAS:** OAuth Shopify/Meta/TikTok → tokens cifrados AES-GCM → jobs `shopify_sync` y `ads_spend_sync` (backfill 30 días + cron diario) → vista `roas_daily` + mapeo campaña→producto.
3. **Generador IA:** usuario elige preset + (opcional) ad de referencia → `POST /api/generator/runs` (presets: `GET/POST /api/generator/presets`; estado: `GET /api/generator/runs/:id`; callback: `POST /api/generator/webhooks/kie`) → Claude planifica con tools → kie.ai `createTask` → polling `recordInfo` (o webhook) → descarga a Storage → outputs del run.
4. **Billing:** Checkout → webhook → `subscriptions` → gating en middleware/API con `plan_limits` + `usage_counters`.

## ADRs (breves)
| # | Decisión | Motivo |
|---|---|---|
| 1 | Fuente de datos MVP = **Meta Graph API `ads_archive`** (Ad Library API) | Oficial, legal, estable. Para anuncios comerciales solo cubre **UE/UK** (DSA). |
| 2 | **Sin scraping web propio en el MVP**; fuera de UE/UK y TikTok → interfaz `PlatformAdapter` con stub; proveedor tercero (Apify/SearchAPI) en fase 2 tras revisión legal y de coste | Evita bloqueos, ToS y una semana perdida en anti-bot. |
| 3 | Cola en Postgres (`scrape_jobs` + `claim_job` con `SKIP LOCKED`) en vez de pgmq/Redis | Cero infra extra; suficiente para <100 jobs/min. pgmq post-MVP si escala. |
| 4 | Tenancy por **`user_id`** en el MVP (alineado con las migraciones del equipo); workspaces/equipos post-MVP | Menos complejidad en RLS esta semana. |
| 5 | Secretos (OAuth tokens, BYOK) cifrados **en la app con AES-256-GCM** (`lib/crypto.ts`, `ciphertext/iv bytea + key_version`, rotación por versión); columnas revocadas a `authenticated` | Portátil a workers Python; Vault/pgsodium descartado por ahora. |
| 9 | Dev de OAuth en **Vercel staging con dominio fijo** (rama `staging`) desde el Día 2; ngrok con dominio estático solo como alternativa local (requiere 2ª app Shopify de dev) | Las Preview URLs cambian y rompen las redirect URLs. |
| 6 | Catálogo de ads **global** compartido; datos de cliente aislados por RLS | Caché común reduce llamadas a la API. |
| 7 | Generación IA orquestada en **API route/Edge** con estado en `generations`, polling desde un cron (Vercel Cron cada minuto) o el worker | Las tareas de kie.ai son asíncronas y pueden tardar minutos (>timeout serverless). |
| 8 | ROAS MVP = **revenue Shopify neto / spend total** por día y por producto (mapeo manual/UTM), no atribución propia | Atribución multi-touch es post-MVP. |

## Seguridad
- **RLS** en todas las tablas; RLS por `auth.uid() = user_id`; catálogo de ads legible por autenticados. Tablas `scrape_jobs`, `jobs`, `proxies` y `stripe_events` sin políticas → solo `service_role`.
- **Escrituras sensibles** (integraciones, API keys, subscriptions) solo desde API routes con `service_role`; el cliente solo lee metadatos (`last4`, estado).
- **Cifrado de keys:** AES-256-GCM en servidor (`lib/crypto.ts`), BD guarda solo ciphertext/iv/key_version/last4; grants de columna impiden leerlos a `authenticated`. Nunca se devuelven al navegador ni se loguean. Validación de key al guardarla (llamada barata).
- **Webhooks:** Stripe (`stripe.webhooks.constructEvent` + idempotencia en `stripe_events`); Shopify (HMAC `X-Shopify-Hmac-Sha256` con el app secret + webhooks GDPR obligatorios `customers/data_request`, `customers/redact`, `shop/redact`); kie.ai callback con token aleatorio por generación en la URL (por verificar si firman).
- **OAuth:** `state` firmado + PKCE donde aplique; validar `hmac` y `shop` en Shopify.
- Storage privado; URLs firmadas de corta duración.

## Límites y riesgos
| Riesgo | Impacto | Mitigación / Plan B MVP |
|---|---|---|
| **Ad Library API solo cubre ads comerciales en UE/UK** | Sin datos de EE. UU./LatAm | Vender MVP como "UE/UK"; países por defecto ES,GB,FR,DE,IT. Fase 2: adapter Apify/SearchAPI (revisión legal + coste). |
| Ad Library API **no da engagement** (likes/comentarios) ni spend comercial | Métrica "winning" incompleta | Proxy: `eu_total_reach` (log10, tope 1M) + días activos + nº variantes. |
| Acceso a Ad Library API requiere verificación de identidad de la cuenta Meta del desarrollador | Puede tardar días | Hacerlo el Día 1 con la cuenta del fundador. |
| Rate limits Graph API | Búsquedas lentas | Caché 24 h, topes (60 días, 20 variantes, 10 países), backoff en worker. |
| **App Review de Meta (ads_read), TikTok Business API y Shopify (app pública + protected customer data para pedidos) puede tardar >1 semana** | ROAS no disponible a usuarios externos el Día 7 | **Plan B:** Meta en *Development mode* (usuarios añadidos como testers de la app); Shopify en **dev store** del Partner Dashboard (app no listada; scopes `read_products,read_orders`); TikTok en sandbox o **import CSV** de spend (Meta y TikTok). Upload CSV de spend como fallback universal. |
| Worker de Data incluye soporte de proxies (`PROXY_URL`, tabla `proxies`) heredado | Contradice "sin scraping propio" si se usa contra webs | Solo permitido para llamadas a la Graph API; `PROXY_URL` vacío por defecto. |
| TikTok Creative Center sin API oficial pública | Sin ads TikTok en buscador | Fuera del MVP (stub en `PlatformAdapter`). |
| kie.ai: inestabilidad reconocida, medios se borran a los 14 días, errores con HTTP 200 + `code` | Generaciones fallidas/perdidas | Copiar a Storage inmediatamente; comprobar siempre `code`; reintentos. |
| Coste de Claude si usamos nuestra key | Margen | BYOK Anthropic opcional; si no, Haiku/Sonnet con tope por plan. |
