# Designer-09 — Generador IA (estático; vídeo como "Pronto")

**Rama sugerida:** `feat/design-generator` · **Depende de:** 02, 03 **y** de `docs/prompts/ai/2026-11-05-static-e2e.md`, que entrega la UI mínima funcional de `/generator` (importar preset, listar, lanzar run static, historial con polling y bloqueo por `missing_keys`). Este prompt **solo cambia la presentación**; no toca la lógica de fetch ni el polling.

## Objetivo
Dar a `/generator` el layout del sistema (README §8.9): columna de formulario con presets y variables, columna de resultados con historial de runs y estados kie, banner de keys que faltan y ad de inspiración cuando se entra con `?source_ad_id=`.

## Leer
- `docs/prompts/ai/2026-11-05-static-e2e.md` y `docs/specs/ai-generator.md` (presets .md, estados `waiting|queuing|generating|success|fail`, `missing_keys`).
- `docs/specs/design/README.md` §8.9 y `components.md` §1, §7 Tabs, §8 Badge, §17, §18, §20.
- Código tras el prompt AI: `apps/web/src/app/(app)/generator/page.tsx` y los componentes que haya creado; `apps/web/src/lib/ai/types.ts` (`Preset`, `Generation`, `GenerationStatus`, `CreateRunBody`), solo lectura.

## Archivos
| Acción | Ruta |
|---|---|
| editar (presentación) | `apps/web/src/app/(app)/generator/page.tsx`, `apps/web/src/components/generator/generator-client.tsx` (existe) y lo que haya dejado el prompt AI |
| crear | `apps/web/src/components/generator/preset-picker.tsx` |
| crear | `apps/web/src/components/generator/preset-import.tsx` (dropzone .md) |
| crear | `apps/web/src/components/generator/generator-form.tsx` |
| crear | `apps/web/src/components/generator/run-status-badge.tsx` |
| crear | `apps/web/src/components/generator/run-card.tsx` |
| crear | `apps/web/src/components/generator/missing-keys-banner.tsx` |
| crear | `apps/web/src/components/generator/source-ad-card.tsx` |
| crear (`npx shadcn@latest add textarea`) | `apps/web/src/components/ui/textarea.tsx` |

Si el prompt AI ya creó componentes con otros nombres, **renómbralos o reestilízalos** en lugar de duplicarlos. La lógica (handlers, `fetch`, intervalos) se mueve sin modificarse.

## Especificación
Layout: `PageHeader title="Generador IA" description="Crea creatividades estáticas a partir de tus presets"` seguido de `div.grid gap-6 lg:grid-cols-[400px_1fr] items-start`.

**Columna formulario** (`Card rounded-2xl p-5 space-y-5 lg:sticky lg:top-0`):
1. `MissingKeysBanner` si falta la key de Claude o de kie (respuesta `missing_keys` o el estado que exponga el prompt AI): `rounded-xl border bg-warning-subtle p-3 text-sm flex gap-3` con `KeyRound text-warning`, "Añade tus API keys de Claude y kie.ai para generar" y `Button size="xs" asChild` → `/settings/keys`. Con el banner visible, Generar queda `disabled`.
2. `SourceAdCard` si llega `?source_ad_id=` (usa `getAdById` de `lib/data`): fila `rounded-lg border p-2 flex gap-2` con thumb `size-12 rounded-md`, "Inspirado en" `text-2xs text-muted-foreground`, nombre de la página y "Quitar" (ghost xs). `// INTEGRATION(generator): enviar source_ad_id en CreateRunBody cuando el API lo acepte`.
3. **Preset**: `PresetPicker` como lista de radio-cards (`role="radiogroup"`), filas `rounded-lg border p-3 flex items-start gap-3 cursor-pointer` (seleccionada: `border-primary bg-brand-subtle`), con nombre `text-sm font-semibold`, Badge del tipo ("Imagen" `neutral`; "Vídeo" `soon` + `disabled` "Pronto") y estilo `text-xs text-muted-foreground`. Al final, `PresetImport`: zona `rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground hover:bg-muted/40` con "Arrastra un preset .md o **selecciona archivo**", que acepta `.md` y usa el handler de importación existente. Error de parseo: `text-xs text-destructive`.
4. **Variables**: `GeneratorForm` con Producto (Input), URL del producto (Input `type="url"`), Brief (Textarea `rows=4` con contador 0/500) y Formato (ToggleGroup `1:1 · 4:5 · 9:16`, items `h-8 px-3 text-xs`). Labels `text-sm font-medium`; ayuda `text-xs text-muted-foreground`.
5. `Button size="lg" className="w-full"` con `Sparkles` "Generar imagen" y `loading` mientras se crea el run.

**Columna resultados**:
- Tabs underline: "Historial" (por defecto) y "Presets" (lista de lectura del contenido del preset seleccionado, `prose`-like `text-sm whitespace-pre-wrap font-mono text-xs bg-muted rounded-lg p-4`).
- Historial: `grid gap-4 grid-cols-[repeat(auto-fill,minmax(220px,1fr))]` de `RunCard`.
- **RunCard** `{ generation: Generation }`: `rounded-xl border bg-card overflow-hidden`. Preview `aspect-square bg-muted`: en `success` la imagen (`outputs.result_urls[0]` o la URL firmada que entregue AI); en estados de proceso, un Skeleton con `animate-pulse` y `Loader2 animate-spin` centrado; en `fail`, `ImageOff text-muted-foreground`. Cuerpo `p-3 space-y-1.5`: `RunStatusBadge`, nombre del preset `text-sm font-medium truncate` y fecha relativa `text-2xs text-muted-foreground`. En `fail`, `text-xs text-destructive line-clamp-2` con `error`. Acciones en `success`: Descargar (ghost xs) y "Usar de nuevo" (ghost xs, rellena el form con `input`).
- **RunStatusBadge** (mapa único, exportado):
  | status | Badge | texto |
  |---|---|---|
  | `waiting`, `queuing` | `neutral` + `Clock` | "En cola" |
  | `generating` | `info` + `Loader2 animate-spin` | "Generando" |
  | `success` | `success` + `Check` | "Listo" |
  | `fail` | `danger` + `X` | "Error" |
- Vacío: `EmptyState` (`Sparkles`) "Genera tu primera creatividad" con "Elige un preset, rellena el producto y pulsa Generar".
- Toasts: al crear un run, "Generación en marcha"; al terminar con éxito, "Imagen lista"; al fallar, error con mensaje (el polling ya existe: solo engancha los toasts a sus transiciones si no los tiene).

## Criterios de aceptación
- [ ] Layout de dos columnas en ≥ lg y una en móvil; formulario sticky.
- [ ] Sin keys: banner visible y Generar deshabilitado con enlace a `/settings/keys`.
- [ ] Los 5 estados kie se pintan con `RunStatusBadge`; vídeo aparece como "Pronto" sin poder seleccionarse.
- [ ] `?source_ad_id=` muestra la card "Inspirado en".
- [ ] `git diff` no cambia URLs, métodos, bodies de `fetch` ni intervalos de polling respecto al prompt AI.
- [ ] Sin hex; typecheck, lint, test y build en verde.

## Verificación
```bash
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
git diff -- src/app/api src/lib/ai   # vacío
```

## NO tocar
- `src/app/api/generator/**`, `src/lib/ai/**`, `src/lib/user-keys.ts`, `src/app/api/keys/**`, Storage.
- Vídeo, A/B, publicación en Meta (post-MVP).
