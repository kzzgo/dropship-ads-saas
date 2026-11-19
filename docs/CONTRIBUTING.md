# Cómo contribuir
El código nuevo lo escribe **Claude Code** a partir de specs y prompts; las personas revisan y aprueban.

- **Ramas:** `main` (producción) ← `staging` (dominio fijo en Vercel, usado por Shopify OAuth) ← `feat/<modulo>-<tarea>`, `fix/...`.
- **PRs:** a `staging`; 1 PR = 1 tarea del roadmap; descripción enlaza la spec y el prompt; CI: typecheck, tests web (vitest) y workers (pytest). Merge `staging → main` tras QA.
- **Specs:** `docs/specs/<módulo>/` (o `docs/specs/<módulo>.md` para las generales). Cambio de contrato ⇒ actualizar `docs/CONTRACTS.md` en el mismo PR.
- **Prompts:** `docs/prompts/<rol>/` (frontend, backend, data, integrations, ai, designer); orden en `docs/prompts/EXECUTION_ORDER.md`. Política de modelos: `TOKEN_POLICY.md`.
- **Migraciones:** nuevas en `supabase/migrations/NNNN_nombre.sql`, nunca editar una ya aplicada. Las migraciones son la única fuente de verdad del schema.
- **Secretos:** nunca en git; solo `.env.example` con nombres.
