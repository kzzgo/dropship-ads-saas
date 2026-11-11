# Roadmap MVP (7 días)

Roles: **FE** frontend, **BE** backend/Next API, **DATA** worker Python/Ad Library, **IA** generador.

| Día | Tareas | Rol | Hecho cuando |
|---|---|---|---|
| **1** | Repo, Next.js + Supabase, migraciones 0001-0016 (hoy), Auth (magic link + Google), layout. **Solicitar ya:** verificación de identidad Meta + acceso Ad Library API, app Shopify Partner (dev store). Token Ad Library funcionando con `curl`. | BE/FE/DATA | Login crea profile; `curl ads_archive` devuelve resultados para ES. |
| **2** | **Vercel staging con dominio fijo (rama `staging`)** + app Shopify apuntando a él. Worker Python: `claim_job`, adapter `MetaAdLibraryAdapter` (ads_archive), `PlatformAdapter` + `StubAdapter` (TikTok / no-UE), upsert ads/advertisers/snapshots, agrupación de variantes (`creative_hash`), `winning_score`. | DATA | Job `meta_ads_search` con keyword + ES,GB,FR,DE,IT persiste ≥100 ads con score. |
| **3** | UI buscador: filtros (keyword, países, días activos, variantes, activo), grid de ads, detalle, guardar en colecciones; `/api/ads/search`, `/api/jobs/:id`. | FE/BE | Usuario busca, ve ads ordenados por score y guarda uno. |
| **4** | **Buscador (prioridad):** datos reales sustituyen mocks, ordenación y filtros por score, detalle con historial de snapshots, colecciones completas, cola de búsquedas por keyword desde la UI. Keys BYOK + onboarding (Claude + kie.ai obligatorias). | FE/BE/DATA | Búsqueda en vivo encola job, devuelve ≥200 ads con score y se guardan en colecciones. |
| **5** | **Shopify stats básicas:** OAuth en staging (dominio fijo), `read_products,read_orders`, webhooks uninstall + GDPR, dashboard de ventas, pedidos, AOV y top productos 7/30 días. Pulido del buscador (paginación, estados vacíos/error, rendimiento). | INT/FE | Dev store conectada muestra stats correctas de 7/30 días. |
| **6** | **Generador IA:** import de presets .md (frontmatter YAML), orquestación Claude→kie.ai con keys del usuario, runs asíncronos con polling/webhook, copia a Storage, historial. | IA/FE | Desde un preset se genera 1 static visible en el historial (vídeo: stretch). |
| **7** | QA end-to-end, tests RLS (2 usuarios), límites básicos, deploy Vercel + worker (Railway/Fly), seeds de presets. | Todos | Checklist de aceptación de las specs MVP en verde en staging. |

## Fuera del MVP (fase 2)
0. **Decidido por k:** Stripe (planes, Checkout, Portal, gating) y ROAS con Meta/TikTok Ads (OAuth Marketing API, gasto diario, `roas_daily`). Las specs `billing.md` y `shopify-roas.md` (parte ROAS) quedan como referencia de fase 2.
1. **Fase 2 datos:** proveedor tercero (Apify/SearchAPI) para fuera de UE/UK y TikTok — tras revisión legal y de coste.
2. Engagement real (likes/comentarios/shares) y estimación de spend.
3. Detección de producto por imagen / tienda Shopify del anunciante (spy de tiendas).
4. Alertas ("avísame cuando un ad supere X días"), seguimiento de anunciantes.
5. Atribución propia (pixel/UTM server-side), COGS y beneficio neto.
6. Equipos/invitaciones en workspace, roles finos.
7. Editor de vídeo, lip-sync, A/B de creatividades, publicar directo en Meta.
8. pgmq / escalado de workers, Shopify App Store listing público.
