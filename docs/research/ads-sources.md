# Fuentes de ads para WinSignal: cómo lo hacen las spy tools y caminos gratis

*Fecha: 5 nov 2026 (Europe/Madrid). Solo investigación web. Sin código. Se alinea con `docs/specs/ad-search.md` y `/workspace/research/trendtrack-research.md`. Lo marcado como **(sin verificar)** sale de un solo blog o de marketing de terceros.*

## 1. Resumen ejecutivo

- **Camino recomendado (gratis y dentro de términos):** API oficial Meta `ads_archive` para UE/UK. Ya es la fuente del MVP. El único bloqueo es que **k verifique su identidad y cree la app de Meta**. Con el token, el worker actual puede cargar ads reales en 1 o 2 días.
- **Complemento gratis y legal:** el dataset público de Google Ads Transparency Center en BigQuery (EEA y Turquía; el primer TB al mes es gratis). Sirve como segunda plataforma, pero no aporta mucho a dropshipping (Search/YouTube/Display).
- **TikTok:** no hay vía gratis y legal para un producto comercial. La Commercial Content API excluye a usuarios comerciales, y Creative Center/Top Ads no tiene API: scrapearlo **viola los ToS de TikTok**.
- **Scraping de la web de Meta Ad Library** (endpoints internos, headless o proxies): da más cobertura pero **viola los Automated Data Collection Terms de Meta** si no hay permiso escrito. Hay riesgo de bloqueo y riesgo legal. No se recomienda.
- **Los ads que se ven hoy en `/ads` son mocks** (ver §5).

## 2. Cómo lo hacen las spy tools

| Herramienta | Fuentes declaradas o observadas | Método típico | Días activos / variantes |
|---|---|---|---|
| **TrendTrack** | Meta Ad Library (incluye datos de transparencia DSA UE/UK), Google Ad Library y TikTok (ads + orgánico). Dice escanear «Shopify y Meta» a diario, con 2-3M de ads nuevos al día | Crawler propio a escala con refresco cada 24 h; método exacto no publicado. Calcula el gasto UE/UK con el reach DSA × un CPM configurable (9 $ por defecto) | Días = fecha de inicio en la Library hasta hoy o la última vez visto. «Ad Rank» propio (desde ene-2026) y «Growth Rank». Las variantes se agrupan por página/creativo (filtros «copy reuse») |
| **Minea** | Facebook, TikTok, Instagram, Pinterest y Snapchat, más tiendas Shopify | Base de datos propia más extensión de Chrome; método de recogida no publicado | Filtros por duración y engagement visible; no publica su metodología |
| **PiPiADS** | Sobre todo TikTok (dice tener 30M+ de ads de TikTok) y Facebook | Base propia con datos de TikTok/Creative Center y feed público. Su extensión captura lo que ves. Método no publicado | Engagement visible de TikTok (views/likes), días entre first seen y last seen |
| **AdSpy** | Facebook e Instagram. Dice tener 209M+ de ads, 225 países y búsqueda en comentarios | No publica el método. La búsqueda por comentarios y reacciones apunta a captura del feed real (panel de usuarios o crawler con sesión) **(inferencia, sin verificar)** | Filtro de duración del ad; reacciones y comentarios como engagement |
| **Foreplay** | Discovery (100M+) curado por la comunidad: ads que **sus usuarios guardan** desde Meta Ad Library y TikTok Creative Center con la extensión, más marcas seguidas en «Spyder» | **Crowdsourcing con extensión** más seguimiento de marcas | Historial de Spyder de hasta 3 años; versiones por marca |
| Similares: AdLib API, Apify, SearchAPI, SerpApi | Wrappers de las librerías públicas (Meta, Google, TikTok…) | APIs comerciales sobre scraping de librerías; el riesgo de ToS pasa al proveedor, o no | Calculan first/last seen y guardan versiones |

**Las tres arquitecturas del sector** (Daily Intel Service):
1. **Crawler en datacenter** sobre librerías públicas: es lo que más escala, pero no ve el targeting personalizado.
2. **Panel de extensión** con usuarios que aceptan instalarla: ve ads reales del feed, pero tiene sesgo de población. Ejemplo público y legal: NYU **Ad Observer**.
3. **Captura manual** desde un dispositivo.

Los vendedores casi nunca dicen cuál usan y suelen mezclarlas.

**Cómo estiman días activos y variantes en general:**
- **Días activos:** `ad_delivery_start_time` (o first seen) hasta `stop_time`, last seen u hoy. Un ad de 30-60+ días se toma como señal de «ganador». Es un proxy, no una prueba.
- **Variantes/duplicados:** varios ads de la misma página con el mismo copy o la misma media, o DCO con varias creatividades. Algunas herramientas usan hash de imagen o vídeo. En nuestro MVP: `hash(body normalizado)+page_id`.
- **Gasto:** solo existe de forma oficial en UE/UK (reach DSA × CPM asumido). Fuera de ahí es estimación propia.

## 3. Fuentes públicas y sus límites

| Fuente | Cobertura | Acceso | Límites / términos |
|---|---|---|---|
| **Meta Graph `ads_archive`** | Todos los ads entregados en **UE/UK** (~1 año) más ads políticos globales (~7 años). Los ads comerciales fuera de UE/UK no salen | Gratis. Requiere verificar identidad en facebook.com/ID, cuenta Meta for Developers, app y token | `ad_reached_countries` obligatorio; rate limit no publicado (error 613); trae `eu_total_reach`; sin clics, ROAS ni archivos de media (solo `ad_snapshot_url`). Platform Terms: no revender datos en bruto |
| **Web de Meta Ad Library** | Ads activos en cualquier país | Pública, sin login | Los [Automated Data Collection Terms](https://www.facebook.com/legal/automated_data_collection_terms) piden **permiso escrito**. Endpoints internos inestables, CAPTCHA y bans. El caso Meta v. Bright Data **no** es luz verde |
| **TikTok Creative Center / Top Ads** | Selección de «top ads» por región, sector y objetivo | Web pública; **no tiene API oficial** | Endpoint interno firmado (`creative_radar_api`, cabeceras `user-sign`) y bloqueo de IPs de datacenter. Los [ToS de TikTok](https://www.tiktok.com/legal/page/us/terms-of-service/en) prohíben extraer datos con medios automatizados sin aprobación escrita |
| **TikTok Commercial Content API** | Ads mostrados en UE (y, según terceros, también EEA/UK/CH/TR) hasta 1 año | Gratis pero necesita solicitud aprobada (~2 días hábiles). Según la documentación de Research Tools, **los usuarios comerciales, creadores y anunciantes no son elegibles** | Pocos registros por llamada y cuota diaria (~1000 req/día según terceros, sin verificar). **WinSignal no es elegible** |
| **Google Ads Transparency Center** | Web global. Dataset `bigquery-public-data.google_ads_transparency_center` (`creative_stats`) solo con **EEA y Turquía** | Proyecto de Google Cloud; facturación de BigQuery con el primer TB al mes gratis | Tiene creative_id, URL, formato y first/last shown por región. Las impresiones van con ~90 días de retraso y falta parte de los creativos frente a la UI. Se rige por los Términos de Google y los Additional Terms del Transparency Center |

## 4. Opciones gratis para tener ads reales en la BD esta semana

| # | Opción | Cobertura | ¿Aprobación / token? | Riesgo de ToS / bloqueo | Esfuerzo | Qué necesita k |
|---|---|---|---|---|---|---|
| **A (base)** | **Meta `ads_archive` API oficial** | Meta (FB/IG/Messenger/AN), países UE + UK | Sí: identidad verificada, app y token de usuario (larga duración) | **Bajo.** Uso conforme; rate limit con backoff (ya implementado) | **1-2 días** cuando haya token (adapter y cola ya existen) | Verificar identidad en facebook.com/ID (puede tardar días), crear app en developers.facebook.com, aceptar los términos de la Ad Library API y pasar el token por un secreto (sin pegarlo en el chat) |
| B | **Google Transparency en BigQuery** | Google Search/YouTube/Display, EEA + TR | Proyecto de GCP con facturación activada (gratis hasta 1 TB al mes) | **Bajo.** Dataset oficial, con términos de Google | 2-3 días (export, mapeo a `ads` con `platform='google'`) | Crear proyecto de GCP, activar facturación y crear una service account de solo lectura |
| C | Extensión propia + guardado manual del equipo o de los usuarios (modelo Foreplay) | Lo que se navegue (Meta Ad Library, Creative Center) | No | **Medio.** Guardar a mano es como un usuario; automatizar el scroll ya es recolección automatizada | 3-5 días | Decidir si se quiere una extensión; política de privacidad |
| D | Seed manual: k o el equipo exportan 50-200 ads a mano desde la web de la Ad Library | Cualquier país | No | Bajo-medio a pequeña escala manual. Sirve solo para la demo, no para producción | 0,5-1 día | Tiempo de alguien |
| E | Trial gratis de proveedor tercero (AdLib API dice dar 5000 créditos al mes gratis; Apify o SearchAPI tienen free tiers) **(sin verificar)** | Global, multi-plataforma | API key del proveedor | **Medio-alto heredado:** scrapean librerías y el riesgo pasa a ellos (o no). La spec lo deja para fase 2, tras revisión legal | 1-2 días | Aprobar la revisión legal (hoy fuera del MVP); crear la cuenta |
| F | Scraping propio de la web de Meta Ad Library (endpoints internos, Playwright y proxies) | Global en Meta | No | **ALTO: viola los Automated Data Collection Terms sin permiso escrito.** CAPTCHA, bans, posible acción legal. Contradice la spec («ningún código del MVP hace scraping HTML») | 3-5 días más mantenimiento continuo | Aceptar el riesgo legal (no recomendado) |
| G | Scraping de TikTok Creative Center | TikTok, top ads por región | No | **ALTO: viola los ToS de TikTok**; firma de peticiones y bloqueo de IPs de datacenter | 3-5 días | No recomendado |
| H | TikTok Commercial Content API | TikTok UE | Solicitud | **No elegible** como uso comercial | — | — |

**Detalle:**
- **A** es la única opción que cumple tres cosas a la vez: es gratis, está dentro de términos y encaja con la arquitectura (`MetaAdapter`, `scrape_jobs`, `eu_total_reach` → engagement). El cuello de botella es humano: la verificación de identidad de k.
- **B** suma una segunda plataforma real y legal. Aporta poco a dropshipping y tiene datos con retraso, así que es opcional.
- **D** desbloquea la demo de `/ads` con datos reales mientras llega el token de A. Hay que marcar esos registros como `source='manual_seed'` y no escalarlo.
- **E, F y G** quedan fuera del MVP por decisión ya tomada (CTO + spec). Si k quiere cobertura fuera de UE/UK o TikTok, la vía menos mala es E, tras revisión legal.

## 5. Recomendación y qué pedir a k

1. **Hoy:** k inicia la verificación de identidad en https://www.facebook.com/ID y crea la app en https://developers.facebook.com, con acceso a la Ad Library API (https://www.facebook.com/ads/library/api/).
2. Cuando haya token, se guarda como secreto (`META_ACCESS_TOKEN`) en el entorno de los workers. El CTO lanza el job «posture corrector» con ES, FR, GB, DE e IT para validar el criterio de ≥50 ads.
3. **Mientras tanto (opcional):** seed manual (D) para la demo, etiquetado como manual.
4. **Opcional, fase 1.5:** Google BigQuery (B), si k crea el proyecto de GCP.
5. **Decisión de k:** confirmar que **no** se hace scraping de Meta ni de TikTok (F y G) y que los proveedores terceros (E) esperan a la revisión legal.

**Estado de `/ads` (revisado en `/workspace/saas-mvp`):** `apps/web/src/app/(app)/ads/page.tsx` → `@/lib/data` → `apps/web/src/lib/data/ads.ts`, que hace `import { ads as mockAds } from "@/lib/mocks"` y filtra/pagina sobre `mockAds` (`apps/web/src/lib/mocks/ads.ts`). **Lo que se ve en `/ads` son datos mock, no la BD.** Además del token, hace falta conectar `lib/data/ads.ts` a Supabase.

## 6. Fuentes citadas

- Meta `ads_archive`: https://developers.facebook.com/docs/graph-api/reference/ads_archive/
- Meta Ad Library API: https://www.facebook.com/ads/library/api/
- Meta Automated Data Collection Terms: https://www.facebook.com/legal/automated_data_collection_terms
- Meta Ad Library tools (UE, archivo 1 año): https://transparency.meta.com/researchtools/ad-library-tools/
- TikTok Commercial Content API: https://developers.tiktok.com/products/commercial-content-api/
- TikTok CCA Getting Started: https://developers.tiktok.com/doc/commercial-content-api-getting-started
- TikTok Research Tools (elegibilidad): https://developers.tiktok.com/products/research-api/ · FAQ: https://developers.tiktok.com/docs/en/research-api-faq
- TikTok Ad Library API (cobertura y cuotas, terceros): https://datatooly.xyz/guides/tiktok-ad-library-api/
- TikTok Creative Center sin API (terceros): https://adextract.co/blog/tiktok-creative-center-api
- TikTok antiscraping: https://www.tiktok.com/privacy/blog/how-we-combat-scraping/en · ToS: https://www.tiktok.com/legal/page/us/terms-of-service/en
- Google BigQuery Transparency (foro): https://discuss.google.dev/t/querying-public-google-ads-transparency-center-table-doesnt-show-all-the-needed-data/177804
- Google datasets (resumen): https://nadaho.github.io/plainrows/competitor-google-ads-json/ · https://adeye.ai/use-cases/scrape-google-ads-transparency-center · https://jaymountconsulting.com/data-sources/google-ads-transparency
- Arquitecturas de spy tools: https://dailyintelservice.com/learn/how-ad-spy-tools-collect-ads-crawlers-vs-panels-vs-manual · https://dailyintelservice.com/compare/ad-spy-chrome-extensions-8-best-for-meta-tiktok-ads
- Foreplay sobre métodos: https://www.foreplay.co/post/ad-spy-alternatives
- Panorama del sector (Foreplay community-curated, TrendTrack, AdSpy 209M): https://segwise.ai/blog/best-ad-spy-competitor-tools
- Foreplay vs AdLib: https://adlibapi.com/compare/adlib-vs-foreplay · TrendTrack vs AdLib: https://adlibapi.com/compare/adlib-vs-trendtrack
- TrendTrack Meta Ads Library: https://www.trendtrack.io/features/meta-ads-library · tutorial (CPM de 9 $, Ad Rank): https://storeverdict.com/trendtrack-ads-library/
- PiPiADS vs Minea vs AdSpy: https://www.pipiads.com/compare/minea-vs-adspy-vs-pipiads
- NYU Ad Observer (panel legal): https://adobserver.org/
