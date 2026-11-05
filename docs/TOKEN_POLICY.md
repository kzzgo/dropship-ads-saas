# Política de tokens (uso de modelos)

**Regla:** agente de código potente solo donde un error es caro o la lógica es no trivial; el resto, modelo barato o plantilla.

| Usar agente potente (Opus/Sonnet-tier, código) | Basta modelo barato (Haiku-tier) o plantilla |
|---|---|
| Orquestación Claude→kie.ai (tool calling, estados, reintentos) | CRUD, formularios, tablas UI (shadcn) |
| Cálculo ROAS, sync incremental, monedas, reembolsos | Copys de landing, emails, textos de error |
| Worker de ingesta, rate limits/backoff, deduplicación de variantes | Parseo de frontmatter (librería `gray-matter`) |
| RLS y políticas de seguridad, webhooks Stripe/Shopify | Seeds, fixtures, migraciones triviales |
| (Fase 2) adapters de terceros anti-bloqueo | Docs y README |

**En producto:** la planificación del generador usa un modelo medio (Sonnet-tier) con prompt cacheado del preset; reescrituras de copy/hooks → Haiku-tier. Tope de tokens por generación y por plan; registrar `llm_tokens_in/out` en `generations`.
