# Prompt Claude Code — FE-04 Detalle de ad (`/ads/[id]`)

## Dependencias
Tras **FE-03**.

## Leer
1. `docs/specs/frontend/04-ad-detail.md`
2. `docs/CONTRACTS.md` (Ads) + mapper de FE-03
3. Design §8.4 solo como referencia visual de contenido — **sin** implementar Drawer (post-MVP)
4. `lib/data/ads.ts`, `advertisers.ts`, `components/ads/ad-card.tsx`, `platform-badge.tsx`

## Objetivo
Página `/ads/[id]`: media, copy, CTA, landing, `score_total`, `eu_total_reach`, países, PlatformBadge, anunciante, relacionados, SaveToCollection.

## Archivos a tocar
- **Nuevo:** `app/(app)/ads/[id]/page.tsx` (+ `loading.tsx` / `not-found.tsx` opcionales)
- Opcional: `components/ads/ad-detail.tsx`

## No tocar
- Drawer/`?ad=`; listado salvo links; API real; migraciones; no commit/push

## Verificación
```bash
cd apps/web && npm run lint && npm run build
```
Manual: id mock OK; id inválido → not found.
