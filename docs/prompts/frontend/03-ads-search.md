# Prompt Claude Code — FE-03 Buscador de ads

## Dependencias
Tras **FE-01**. Puede ir en paralelo con FE-02. **Antes** de FE-04 (el detalle enlaza desde cards).

## Leer
1. `docs/specs/frontend/03-ads-search.md`
2. `docs/specs/ad-search.md` (producto; **no** implementar `/api/ads/search` aún)
3. `/workspace/design-system/components.md` §§4, 9, 17 (filters, AdCard, empty/skeleton) + README §8.3
4. `apps/web/src/types/index.ts`, `lib/data/ads.ts`, `lib/labels.ts`
5. `components/ads/ad-card.tsx`, `ad-filters.tsx`, `save-to-collection.tsx`
6. Refs visuales opcionales: `/workspace/design-system/refs/ads_*.png`, `preview.png`

## Objetivo
Crear `apps/web/src/app/(app)/ads/page.tsx`: filtros (query params) + grid `AdCard` + paginación + empty/loading, datos solo vía `lib/data/ads.listAds`.

## Archivos a tocar
- **Nuevo:** `apps/web/src/app/(app)/ads/page.tsx` (+ opcional `loading.tsx`)
- `components/ads/ad-card.tsx`, `ad-filters.tsx` (ajustar a spec/design sin reescribir desde cero)
- Opcional: `components/ads/ad-card-skeleton.tsx`, `components/ads/ads-pagination.tsx`
- **No** cambiar firma pública de `listAds` salvo bug; **no** importar `lib/mocks` desde la page

## No tocar
- Detalle `[id]` (FE-04), auth, API ads real, workers, schema
- No commit/push

## Dependencia CTO
Tipos `Platform | "all"` / iconos — convivir con selects actuales; no bloquear el lote.

## Comprobación final
```bash
cd apps/web && npm run lint && npm run build
```
Manual rápido: `/ads`, filtrar por `q` y país, paginar, click card → `/ads/<id>` (404 OK hasta FE-04).
