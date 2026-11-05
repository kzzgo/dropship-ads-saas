# Prompt Claude Code — FE-03 Buscador de ads

## Dependencias
Tras **FE-01**. Paralelo a FE-02 OK. Antes de FE-04.

## Leer
1. `docs/specs/frontend/03-ads-search.md` + `README.md` (contrato tipos)
2. `docs/CONTRACTS.md` (Ads), `docs/specs/ad-search.md` (no implementar API search aún)
3. `docs/specs/design/components.md` §§4, 8–9, 17 (chips, badges, AdCard, skeleton) — **ignorar** FilterBar presets / Calendar / ⌘K (post-MVP)
4. `src/types/index.ts`, `lib/data/ads.ts`, `lib/labels.ts`, `components/ads/*`

## Objetivo
Crear `/ads`: panel filtros con MultiSelect países (UE+UK) y plataformas, Select fecha 7/30/90/Todo, chips activos + Limpiar, grid AdCard + PlatformBadge + AdCardSkeleton + paginación. Mapper contrato en `lib/data` (`platform` meta|…, `score_total`, `eu_total_reach`, `publisher_platforms`→FB/IG).

## Archivos a tocar
- **Nuevo:** `app/(app)/ads/page.tsx` (+ `loading.tsx` opcional)
- `components/ads/ad-card.tsx`, `ad-filters.tsx`
- **Nuevos sugeridos:** `platform-badge.tsx`, `ad-card-skeleton.tsx`, `multi-select.tsx`, `active-filter-chips.tsx`
- shadcn: añadir `command` / `popover` si faltan
- Ajustar `types` + `lib/data` + mocks al contrato (eliminar `engagementScore` / platform facebook|instagram como Platform)
- Colecciones UI: solo `name`

## No tocar
- Detalle `[id]` (FE-04); Calendar; Drawer; ⌘K; FilterBar presets; `/api/ads/search`; workers
- No commit/push

## Verificación
```bash
cd apps/web && npm run lint && npm run build
```
Manual: filtrar países multi, presets fecha, quitar chips, paginar, click → `/ads/<id>`.
