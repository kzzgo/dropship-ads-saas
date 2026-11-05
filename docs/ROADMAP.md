# Roadmap MVP (7 días)

Roles: **FE** frontend, **BE** backend/Next API, **DATA** worker Python/Ad Library, **IA** generador.

| Día | Tareas | Rol | Hecho cuando |
|---|---|---|---|
| **1** | Repo local, Next.js + Supabase, `schema.sql` como migración, Auth (email magic link + Google), layout. **Solicitar ya:** verificación identidad Meta + acceso Ad Library API, app Meta (ads_read, dev mode), app Shopify Partner, app TikTok for Business. Token Ad Library funcionando con `curl`. | BE/FE/DATA | Login crea profile+workspace+subscription free; `curl ads_archive` devuelve resultados para ES. |
| **2** | **Vercel staging con dominio fijo (rama `staging`)** + app Shopify apuntando a él. Worker Python: `claim_job`, adapter `MetaAdLibraryAdapter` (ads_archive), `PlatformAdapter` + `StubAdapter` (TikTok / no-UE), upsert ads/advertisers/snapshots, agrupación de variantes (`creative_hash`), `winning_score`. | DATA | Job `meta_ads_search` con keyword + ES,GB,FR,DE,IT persiste ≥100 ads con score. |
| **3** | UI buscador: filtros (keyword, países, días activos, variantes, activo), grid de ads, detalle, guardar en colecciones; `/api/ads/search`, `/api/jobs/:id`. | FE/BE | Usuario busca, ve ads ordenados por score y guarda uno. |
| **4** | Stripe: productos/precios, Checkout, Portal, webhook, `plan_limits` + `usage_counters`, gating. Shopify OAuth + sync pedidos/productos (30 días) + webhooks GDPR/uninstall. | BE | Pago test sube plan; tienda dev conectada muestra pedidos. |
| **5** | Meta Marketing OAuth (dev mode) + `ads_spend_sync` (insights por campaña/día); TikTok OAuth o **CSV import**; vista `roas_daily`, mapeo campaña→producto, dashboard ROAS. | BE/FE | Dashboard muestra revenue, spend y ROAS diario de la tienda de prueba. |
| **6** | Generador IA: BYOK (Vault), editor/listado de presets .md (parser frontmatter + wikilinks), orquestación Claude→kie.ai, polling cron, guardado en Storage, galería. | IA/FE | Desde un ad guardado + preset se genera 1 imagen y 1 vídeo visibles en la galería. |
| **7** | QA end-to-end, RLS tests (2 usuarios), Sentry, límites, landing + pricing, deploy Vercel + Railway, seeds de presets del sistema. | Todos | Checklist de aceptación de todas las specs en verde en producción. |

## Fuera del MVP (backlog post-MVP)
1. **Fase 2 datos:** proveedor tercero (Apify/SearchAPI) para fuera de UE/UK y TikTok — tras revisión legal y de coste.
2. Engagement real (likes/comentarios/shares) y estimación de spend.
3. Detección de producto por imagen / tienda Shopify del anunciante (spy de tiendas).
4. Alertas ("avísame cuando un ad supere X días"), seguimiento de anunciantes.
5. Atribución propia (pixel/UTM server-side), COGS y beneficio neto.
6. Equipos/invitaciones en workspace, roles finos.
7. Editor de vídeo, lip-sync, A/B de creatividades, publicar directo en Meta.
8. pgmq / escalado de workers, Shopify App Store listing público.
