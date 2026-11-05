# 05 — Staging Vercel + Partner Dashboard: checklist operable y env alineados

## Contexto
Spec aprobada: `docs/specs/integrations/shopify-dev-environment.md` (dominio fijo en Vercel, sin túnel).
La spec menciona `SUPABASE_URL` / `SUPABASE_ANON_KEY`, pero el código usa `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ver `.env.example` raíz y `createServiceClient`).
Aún no hay evidencia en repo de que la app Partner ni el proyecto Vercel staging estén configurados.

## Archivos a tocar
- `docs/specs/integrations/shopify-dev-environment.md` (corregir nombres de env; checklist paso a paso para k/CTO)
- Opcional: `docs/specs/integrations/shopify-partner-checklist.md` (si el archivo anterior se queda largo)
- `.env.example` solo si falta alguna var Shopify ya usada por el código
- **No** commitear `.env`, valores reales, ni API secrets

## Criterios de aceptación
1. Spec lista env **exactamente** como las lee el código (`NEXT_PUBLIC_*`, `SHOPIFY_*`, `ENCRYPTION_KEY`, `ENCRYPTION_KEY_VERSION`, `SUPABASE_SERVICE_ROLE_KEY`).
2. Checklist con: App URL, redirect URL, compliance webhooks (3), scopes `read_products,read_orders`, dónde pegar key/secret en Vercel (Preview≠staging fijo), recordatorio de no usar Preview URLs efímeras.
3. Criterios de aceptación de la spec (install, uninstall, GDPR HMAC, stats) siguen siendo la definición de “done” operativa.
4. Ningún secret en el diff.

## Comandos de verificación
```bash
rg -n "SUPABASE_URL|NEXT_PUBLIC_SUPABASE|SHOPIFY_" docs/specs/integrations .env.example apps/web/src/lib/shopify/env.ts apps/web/src/lib/supabase
# Revisar diff: no debe haber valores secretos
```

## Fuera de alcance
- Crear la cuenta Vercel/Partner (eso lo pide el CTO a k).
- Código de Meta/TikTok, write_products.
- No imprimir secrets.
