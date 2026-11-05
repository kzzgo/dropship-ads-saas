# 02 — Alinear migración `shopify_stores` con el resto del monorepo

## Contexto
`0004_shopify_stores.sql` referencia `auth.users(id)` y define `public.set_updated_at()`, mientras el resto de tablas usan `public.profiles(id)` y el trigger `handle_updated_at()` de `0001_auth_keys.sql`. No rompe en fresco, pero diverge del contrato del monorepo y de `schema.sql`.

## Archivos a tocar
- `supabase/migrations/0004_shopify_stores.sql` (editar in-place **solo si la migración aún no se aplicó en prod/staging**; si ya se aplicó, crear `0006_shopify_stores_align.sql` con `ALTER` + drop de `set_updated_at` si nadie más la usa)
- `supabase/schema.sql` (regenerar o sincronizar el bloque 0004 para que coincida)
- Comentario breve en `docs/CONTRACTS.md` si hace falta

## Criterios de aceptación
1. `shopify_stores.user_id` → `public.profiles(id) on delete cascade`.
2. Trigger de `updated_at` usa `public.handle_updated_at()`; no se introduce/mantiene una segunda función `set_updated_at` solo para Shopify.
3. RLS, grants (sin ciphertext/iv a `authenticated`) y vista `shopify_stores_public` se conservan.
4. Orden de migraciones intacto: 0001…0005; no renombrar 0004 si ya está en el árbol.
5. SQL válido (revisión manual / `supabase db lint` si está disponible).

## Comandos de verificación
```bash
rg -n "set_updated_at|references auth.users|shopify_stores" supabase/migrations supabase/schema.sql
# Si hay CLI: supabase db reset (solo entorno local efímero)
```

## Fuera de alcance
- Tablas Meta/ROAS (`ad_accounts`, etc.).
- Cambiar el formato de cifrado bytea.
- No imprimir secrets.
