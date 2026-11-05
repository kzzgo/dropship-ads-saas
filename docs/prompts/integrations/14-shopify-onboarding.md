# Integrations 14 · Paso Shopify del onboarding (real, no placeholder)

> Rama `feat/shopify-onboarding` desde main. Hoy `src/app/onboarding/page.tsx` (paso 2 "Shopify") muestra un input placeholder sin acción. INT-A ya tiene el flujo OAuth: `src/app/api/shopify/install/route.ts` → `callback/route.ts` → RPC `upsert_shopify_store` (0007), y el webhook `app-uninstalled`. Utilidades de dominio: `src/lib/**/shop-domain*` (con tests en `tests/shop-domain.test.ts`). Estilo: `docs/specs/design/glass.md` y B/N v3.

## Tareas
1. **Paso Shopify** del onboarding:
   - Input "Dominio de tu tienda", con `tu-tienda.myshopify.com` como placeholder.
   - Valida con el normalizador/validador de dominio que ya existe; reutilízalo, no lo dupliques. Muestra el error inline. Acepta `tu-tienda` y lo completa a `.myshopify.com` solo si el helper ya lo hace.
   - El botón `variant="action"` "Conectar Shopify" navega a la ruta install existente con el dominio (y `next`/return a `/onboarding?step=shopify` o al destino que soporte el flujo actual, sin romper el redirect de INT-A a `/shopify?shop=…`; si hace falta un parámetro de retorno, añádelo de forma mínima y validada en install/callback).
   - No dupliques la lógica OAuth, el HMAC ni `upsert_shopify_store`.
2. **Estados** (lee el estado real de `shopify_stores` del usuario con el cliente de servidor y RLS, y los query params del callback si existen):
   - **sin conectar**: el formulario;
   - **conectado**: dominio, check y "Continuar";
   - **desinstalado** (uninstalled_at o token null): aviso y "Reconectar" (action);
   - **error** (por ejemplo `?shopify_error=` del callback, 403/409 de INT-A): mensaje claro y reintento.
3. **Saltar el paso**: "Saltar por ahora" (ghost/outline) termina el onboarding igual que hoy (`/api/onboarding/complete`).
4. **UI**: tarjeta `glass` (no en los inputs); verde solo en el botón `action`. No cambies el copy del paso 1.
5. **Tests (vitest)**: validación del dominio en el paso, construcción de la URL de install, resolución de estado (sin tienda, conectada, desinstalada, error) como función pura, y que saltar llama a complete.

## Aceptación
- typecheck, test y build en verde; lint sin errores nuevos; grep de marca y violeta vacío.
- Haz commit solo de lo que cambies. No hagas push.
