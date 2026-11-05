# 06 — Errores HTTP alineados al contrato + rate limit básico en stats

## Contexto
`docs/CONTRACTS.md` / `shopify-roas.md` definen: HMAC inválido → 401; shop mal → 400; state/sesión → 403; integración desinstalada → 409; token Shopify revocado (401 Admin API) → marcar `uninstalled_at` y pedir reconexión.
Hoy `/api/shopify/stats` envuelve casi todo en 500 con `err.message`. El cliente GraphQL ya reintenta throttle 429 de Shopify; no hay límite por usuario en nuestra ruta.

## Archivos a tocar
- `apps/web/src/app/api/shopify/stats/route.ts`
- `apps/web/src/lib/shopify/graphql.ts` y/o `stats.ts` (detectar 401/403 de Shopify y tipar error)
- `apps/web/src/app/api/shopify/callback/route.ts` / `install/route.ts` si los status no cumplen el contrato
- Helper pequeño opcional: `apps/web/src/lib/shopify/http-error.ts` o rate-limit in-memory/Upstash **mínimo** (documentar si es best-effort por instancia)
- Tests vitest de mapeo de errores si es práctico sin red

## Criterios de aceptación
1. Stats: 401 sin sesión, 400 shop/range inválidos, 404 tienda ajena/inexistente, 409 desinstalada/sin token, 502 proveedor, sin filtrar secretos en el body.
2. Si Admin API responde 401 por token revocado: actualizar fila (`uninstalled_at` + null ciphertext/iv) y devolver 409 con código estable (`code: "shopify_reauth_required"` o el acordado en CONTRACTS).
3. Rate limit básico en `GET /api/shopify/stats` (p.ej. N req/min/usuario): respuesta 429 con `Retry-After` o JSON claro.
4. Throttle GraphQL existente se mantiene.
5. `npm run typecheck && npm test` verde.

## Comandos de verificación
```bash
cd apps/web && npm run typecheck && npm test
rg -n "409|shopify_reauth|429|uninstalled_at" src/app/api/shopify src/lib/shopify
```

## Fuera de alcance
- WAF/Cloudflare, billing quotas (402), Meta/TikTok.
- No loguear tokens ni HMAC secrets.
