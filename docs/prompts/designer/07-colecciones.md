# Designer-07 — Colecciones

**Rama sugerida:** `feat/design-collections` · **Depende de:** 05, 06 · Sin prompt FE equivalente: este prompt define UI y datos mock.

## Objetivo
Sustituir el EmptyState de `/collections` por la gestión de colecciones (crear, renombrar, eliminar, ver y quitar ads) y pulir el diálogo "Guardar en colección". **Las colecciones solo tienen `name`** (contrato FE: sin descripción ni color).

## Leer
- `docs/specs/frontend/README.md` ("Colecciones: solo `name`"), `docs/specs/ad-search.md` (endpoints `GET/POST /api/collections`, `POST/DELETE /api/saved-ads`, gating `saved_ads_max` → 402).
- `docs/specs/design/components.md` §9 (footer "Guardar"), §16 Modal, §17 Empty, §18 Toast, §20 Paywall inline.
- Ref: `docs/specs/design/refs/colecciones-carpetas-esquema.jpg` (la jerarquía de carpetas es post-MVP; en MVP la lista es plana).
- Código: `apps/web/src/lib/data/collections.ts`, `apps/web/src/components/ads/save-to-collection.tsx`, `apps/web/src/app/(app)/collections/page.tsx`, `apps/web/src/types/index.ts` (`Collection`).

## Archivos
| Acción | Ruta |
|---|---|
| editar | `apps/web/src/app/(app)/collections/page.tsx` |
| crear | `apps/web/src/app/(app)/collections/[id]/page.tsx`, `apps/web/src/app/(app)/collections/[id]/not-found.tsx`, `apps/web/src/app/(app)/collections/loading.tsx` |
| crear | `apps/web/src/app/(app)/collections/actions.ts` (Server Actions) |
| crear | `apps/web/src/components/collections/collection-card.tsx` |
| crear | `apps/web/src/components/collections/collection-name-dialog.tsx` (crear y renombrar) |
| crear | `apps/web/src/components/collections/delete-collection-dialog.tsx` |
| editar | `apps/web/src/components/ads/save-to-collection.tsx` |
| editar | `apps/web/src/lib/data/collections.ts` (mutaciones mock en memoria) |

## Especificación
**lib/data/collections.ts**: añade `createCollection(name)`, `renameCollection(id, name)`, `deleteCollection(id)`, `addAdToCollections(adId, collectionIds[])`, `removeAdFromCollection(collectionId, adId)` y `listCollectionsForAd(adId)`. Hoy mutan un array en memoria del módulo; cada una lleva `// INTEGRATION(/api/collections | /api/saved-ads)`. Valida `name` (1–60 caracteres, trim, único por usuario; error `"name_taken"`). Simula el 402 cuando una colección supera 200 ads (`// INTEGRATION(plan_limits.saved_ads_max)`).

**actions.ts**: Server Actions que llaman a `lib/data` y hacen `revalidatePath("/collections")` (consulta en `node_modules/next/dist/docs` el API vigente de revalidación con `cacheComponents`). Devuelven `{ ok: true } | { ok: false; code: "name_taken" | "quota_exceeded" | "invalid" }`.

**/collections**:
- `PageHeader title="Colecciones" count={n} actions={<Button size="sm"><Plus/> Nueva colección</Button>}`.
- Grid `grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]` de `CollectionCard`.
- Vacío: `EmptyState` (`Bookmark`) "Aún no tienes colecciones" con "Guarda anuncios ganadores para verlos luego" y acciones [Nueva colección] [Explorar anuncios → `/ads`].

**CollectionCard** `{ collection; coverAds: Ad[] }`: `Link` → `/collections/[id]`, `rounded-xl border bg-card overflow-hidden hover:shadow-pop`. Portada `aspect-[16/10] grid grid-cols-2 grid-rows-2 gap-0.5 bg-muted` con hasta 4 miniaturas `object-cover` (los huecos en `bg-muted` con `ImageIcon` en `text-muted-foreground/50`). Cuerpo `p-3 flex items-start justify-between`: nombre `text-sm font-semibold truncate` y "{n} anuncios · actualizada {formatDate}" en `text-xs text-muted-foreground`. DropdownMenu ⋯ con Renombrar / Eliminar (`text-destructive`). **No** muestres color ni descripción aunque el tipo los tenga.

**/collections/[id]**: `PageHeader backHref="/collections" title={name} count={n}` con acciones Renombrar (outline sm) y menú ⋯ → Eliminar. Grid de `AdCard`, cuyo menú ⋯ añade "Quitar de la colección" (toast con "Deshacer"). Vacío: "Esta colección está vacía" + "Explorar anuncios".

**CollectionNameDialog**: Dialog `sm:max-w-md` con título "Nueva colección" o "Renombrar colección", Input autofocus con contador `text-2xs` "12/60" y error inline "Ya tienes una colección con ese nombre". Footer: Cancelar (ghost) y Guardar (default, `loading`).

**DeleteCollectionDialog**: título "¿Eliminar «{name}»?", descripción "Los anuncios no se borran, solo se quitan de esta colección." y Button `destructive` "Eliminar".

**SaveToCollection** (diálogo): lista de colecciones con `Checkbox` (marcadas las que ya contienen el ad, vía `listCollectionsForAd`), filas `h-10 px-3 rounded-lg hover:bg-muted/50` con el nombre y "{n}" en `text-xs text-muted-foreground tabular` (**sin punto de color**). Al final, fila inline "+ Nueva colección" que al pulsarla se convierte en Input + Enter. Footer: Guardar → toast success "Guardado en «X»" (o "en N colecciones"). Si la respuesta es 402, muestra en el diálogo el banner `bg-brand-subtle` "Has llegado al límite de anuncios guardados de tu plan" con `Button variant="lime" size="sm"` "Mejorar plan" → `/billing`. Quita el texto "UI mock, sin persistencia" y el `<code>` con el id.

## Criterios de aceptación
- [ ] Crear, renombrar y eliminar funcionan en la sesión (mock en memoria), con validación y toasts.
- [ ] Guardar un ad desde `/ads` o `/ads/[id]` hace que aparezca en `/collections/[id]`, y quitarlo lo elimina.
- [ ] No se muestra color ni descripción en ninguna UI de colecciones.
- [ ] Estados vacío, not-found y loading presentes.
- [ ] Ningún import de `@/lib/mocks` fuera de `lib/data`; sin hex.
- [ ] typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
```

## NO tocar
- Migraciones ni tablas `collections`/`saved_ads`. No crees `/api/collections` (es de Backend/FE en la integración).
- Árbol de carpetas anidadas, compartir con el equipo ni drag & drop (post-MVP, 90).
