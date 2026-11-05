# Prompt Claude Code — FE-04 Detalle de ad

## Dependencias
Tras **FE-03** (cards y ruta `/ads` existen). FE-02 no requerido.

## Leer
1. `docs/specs/frontend/04-ad-detail.md`
2. `/workspace/design-system/README.md` §8.4 + `components.md` §16 (drawer)
3. `lib/data/ads.ts` (`getAdById`, `listAdsByAdvertiser`), `lib/data/advertisers.ts`, `lib/data/products.ts`
4. `components/ads/ad-card.tsx`, `save-to-collection.tsx`
5. Tipos `Ad` / `Advertiser` en `src/types/index.ts`

## Objetivo
Crear `apps/web/src/app/(app)/ads/[id]/page.tsx` con detalle completo (media, copy, métricas mock, anunciante, relacionados, guardar). Drawer `?ad=` es **opcional**; priorizar página.

## Archivos a tocar
- **Nuevo:** `apps/web/src/app/(app)/ads/[id]/page.tsx` (+ opcional `loading.tsx`, `not-found.tsx`)
- Opcional: `components/ads/ad-detail.tsx` (server o client parts)
- Reutilizar shadcn existentes; no nuevos primitivos si hay equivalente

## No tocar
- Filtros/listado salvo links rotos; `lib/mocks` datos (salvo bug de id); API `/api/ads/:id`; migraciones
- No mapear aún columnas Postgres (`eu_total_reach`, etc.) — seguir tipos UI
- No commit/push

## Comprobación final
```bash
cd apps/web && npm run lint && npm run build
```
Manual: abrir un id de mock desde `/ads`; id inventado → not found.
