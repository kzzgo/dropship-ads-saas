# Runbook: smoke e2e Shopify (dev store)

**Doc operativo** (no es prompt). Prerrequisitos: Partner app, staging dominio fijo, env Vercel, migración `shopify_stores` aplicada, usuario Supabase de prueba. Ver también `shopify-dev-environment.md`.

## Pasos
1. Login en staging (sesión cookies `@supabase/ssr`).
2. Install (manual consent en admin Shopify):
   `${SHOPIFY_APP_URL}/api/shopify/install?shop=<dev>.myshopify.com`
3. Comprobar redirect a `/shopify?shop=…` y fila en `shopify_stores` con ciphertext no null (service role; **no** volcar el ciphertext en chats/PRs).
4. `GET /api/shopify/stats?shop=<dev>.myshopify.com&range=7d` → 200 con `currency`, `totalSales`, `orderCount`, `aov`, `topProducts`.
5. Desinstalar app en admin → webhook `app/uninstalled` → `uninstalled_at` set, token null.
6. Firmar localmente un POST a un webhook GDPR: HMAC inválido → 401; válido → 200.

## Script (opt-in, no CI sin secretos)
Si se añade `apps/web/scripts/shopify-smoke.sh`, debe:
- Fallar claro si faltan env
- **Nunca** `echo` de `SHOPIFY_API_SECRET`, tokens o ciphertext
- Documentar qué pasos siguen siendo manuales (consent OAuth)

## Fuera de alcance
App Store público, Meta/TikTok, ROAS, `write_products`.
