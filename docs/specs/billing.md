# Spec — Billing (Stripe)

## Alcance MVP
Planes `free`, `starter`, `pro` (precios mensuales; importes **por decidir**). Stripe Checkout + Customer Portal; webhooks; gating por `plan_limits` + `consume_quota()`. Post-MVP: anual, cupones, uso medido, trials.

## User stories
1. Me suscribo desde /billing y el plan cambia al instante tras el pago.
2. Gestiono/cancelo desde el Portal.
3. Si supero el límite veo un upsell.

## Endpoints
| Método | Ruta | |
|---|---|---|
| POST | `/api/stripe/checkout` | `{price_id}` → URL Checkout (`client_reference_id=user_id`, crea/reusa customer) |
| POST | `/api/stripe/portal` | URL Customer Portal |
| POST | `/api/stripe/webhook` | raw body + `stripe.webhooks.constructEvent` |
Eventos: `checkout.session.completed`, `customer.subscription.created|updated|deleted`, `invoice.payment_failed`.

## Tablas
`subscriptions` (0001 + columnas 0005), `stripe_events` (idempotencia), `plan_limits`, `usage_counters`.

## Errores
Firma inválida → 400; evento repetido → 200 sin reprocesar; `past_due` → mantener acceso 3 días y banner; price_id desconocido → log + 200.

## Criterios de aceptación
- [ ] Pago en modo test sube a `starter` en <10 s.
- [ ] Reenviar el mismo evento no duplica efectos.
- [ ] Cancelación al fin de periodo baja a `free` en `customer.subscription.deleted`.
- [ ] Endpoints gated devuelven 402 `quota_exceeded`.
