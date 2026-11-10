# AI 13 · Generador: "URL del producto" y "Formato" de punta a punta

> Rama `feat/generator-fields` desde main. Contrato: `docs/CONTRACTS.md` (`POST /api/generator/runs {preset_id, variables, source_ad_id?}`), `docs/specs/ai-generator.md` y `src/lib/ai/*`. Estilo: `docs/specs/design/glass.md` y B/N v3. El verde va solo en `variant="action"`.

## Tareas
1. **Formulario de /generator** (`src/app/(app)/generator/page.tsx` y sus componentes): añade los campos "URL del producto" (input url) y "Formato" (select). Las opciones de Formato salen de los formatos y aspect ratios que ya soporta el código (presets, `lib/ai/types.ts` o los modelos de kie.ai que se usan). No inventes otros. Si hay varios candidatos, elige el que ya se usa para `kind` o el aspect ratio y documéntalo en el PR. Los dos campos se envían a `/api/generator/runs` (y a cualquier otro `/api/generator/*` que cree runs).
2. **Esquema zod compartido** en `src/lib/ai/` (o en el sitio donde vivan los esquemas del generador). Se usa en el cliente, con errores inline por campo, y en el servidor, donde responde 400 `{error:"invalid_input", fields}`.
   - `product_url`: URL válida, solo `http:` o `https:`, con trim y un máximo razonable (2048).
   - `format`: `z.enum([...])` con los valores del punto 1.
   - Decide de forma razonable si son obligatorios u opcionales según el flujo actual y documéntalo. Con source_ad_id, la URL puede ser opcional.
   - Mantén la compatibilidad con el contrato: son campos adicionales al body.
3. **Orquestación:** `product_url` y `format` tienen que llegar al prompt o plan que se orquesta hacia kie.ai (el plan de Claude o el builder de prompt). `format` además fija el aspect ratio u opción equivalente de la request a kie.ai si el código lo soporta.
4. **Persistencia:** guarda los dos campos en `generations`. **No hay columnas dedicadas** (solo `input jsonb`). Guárdalos dentro de `input` (`input.product_url`, `input.format`) y **no** crees ninguna migración. Indícalo en tu resumen final.
5. **UI:** usa los inputs y select existentes de shadcn con el estilo v3. Si el formulario vive en una tarjeta destacada, puede llevar `glass`, pero los inputs no. El botón de generar es el único `action`. No cambies el resto del copy.
6. **Tests (vitest):**
   - esquema: URL válida e inválida (ftp:, javascript:, vacía), formato válido e inválido;
   - route handler o función de servidor: 400 con campos inválidos, y los campos llegan a `input` y al builder del prompt (con mocks, sin llamadas reales).

## Aceptación
- typecheck, test y build en verde, lint sin errores nuevos y grep de marca/violeta vacío.
- Haz commit solo de lo que cambies. No hagas push.
