# 08 — Smoke e2e contra Shopify dev store

## Contexto
Los unit tests (18) cubren HMAC/domain/crypto/agregación. Los criterios de `shopify-dev-environment.md` exigen install real, uninstall webhook, GDPR HMAC y stats contra una dev store. Eso aún no está automatizado ni checklistado como runbook ejecutable en el repo.

**Prerrequisitos (humanos / CTO):** app Partner, staging con dominio fijo, env en Vercel, migración 0004 aplicada, usuario de prueba en Supabase.

## Archivos a tocar
- `docs/specs/integrations/shopify-smoke.md` (runbook paso a paso) **y/o**
- `apps/web/scripts/shopify-smoke.sh` (o `.ts`) que: no imprima secrets; lea env; llame install URL (documentar parte manual del consent); verifique fila vía service role; llame stats; simule webhook HMAC localmente con `SHOPIFY_API_SECRET` solo en runtime local
- Referencia desde `docs/specs/integrations/shopify-dev-environment.md`

## Criterios de aceptación
1. Runbook/script cubre: install OAuth → fila `shopify_stores` con ciphertext no null → `GET /api/shopify/stats?range=7d` 200 → uninstall marca `uninstalled_at` → POST webhook con HMAC malo 401 / bueno 200.
2. El script falla con mensaje claro si faltan env; **nunca** echo de `SHOPIFY_API_SECRET`, tokens o ciphertext.
3. Documenta qué pasos son manuales (consent screen del admin Shopify).
4. Typecheck/tests unitarios siguen verdes (el smoke puede ser opt-in, no parte de `npm test` CI sin secretos).

## Comandos de verificación
```bash
cd apps/web && npm run typecheck && npm test
# Opt-in local (con .env.local cargado, sin pegar secrets en el chat):
# bash scripts/shopify-smoke.sh   # o el comando que se documente
```

## Fuera de alcance
- App Store listing público, `write_products`, Meta/TikTok, ROAS.
- Meter secrets en el repo o en los prompts.
