# Spec — Generador de ads con IA (presets .md + Claude → kie.ai, BYOK)

## Alcance MVP
- Presets en Markdown estilo Obsidian (frontmatter YAML + `[[wikilinks]]`), del sistema y del usuario.
- Claude (key del usuario si la hay; si no, la nuestra con tope por plan) planifica y llama a kie.ai vía **tool calling** con la **key kie.ai del usuario (BYOK, obligatoria)**.
- Salidas: imagen estática y vídeo corto. Guardado en Supabase Storage (kie.ai borra medios a los 14 días).
- Post-MVP: edición/encadenado de vídeo, lip-sync, A/B, publicación directa en Meta, librería compartida de presets.

## Formato de preset
```markdown
---
id: ugc-problema-solucion
title: UGC problema → solución
type: video            # image | video
model: veo3_fast       # id de modelo kie.ai (por verificar en kie.ai/market)
aspect_ratio: "9:16"
duration_s: 8
language: es
variables: [product_name, pain_point, benefit, cta]
uses: ["[[hooks-dolor]]", "[[estilo-ugc-movil]]"]
tags: [ugc, tiktok, problema-solucion]
---
# Objetivo
Vídeo UGC vertical para {{product_name}}.

## Guion
1. Hook (0-2 s): persona frustrada por {{pain_point}}. Ver [[hooks-dolor]].
2. Demo (2-6 s): usa {{product_name}} y muestra {{benefit}}.
3. CTA (6-8 s): "{{cta}}".

## Estilo
Seguir [[estilo-ugc-movil]]. Sin logos de terceros ni claims médicos.
```
Reglas del parser (`lib/ai/parse-preset.ts`): frontmatter → `presets.frontmatter jsonb`; wikilinks `[[slug]]` resueltos contra presets/`preset_files` del usuario y del sistema (profundidad máx. 2, sin ciclos); `{{var}}` deben estar en `variables`.

## Flujo
```mermaid
sequenceDiagram
  participant UI
  participant API as Next API /api/generator/runs
  participant C as Claude (Messages API)
  participant K as kie.ai
  participant S as Storage
  UI->>API: POST {preset_id, vars, source_ad_id?}
  API->>API: gating plan + leer keys (decrypt AES-GCM)
  API->>C: system=preset+links, tools=[kie_create_image, kie_create_video]
  C-->>API: tool_use(kie_create_*, {prompt, model, aspect_ratio})
  API->>K: POST /api/v1/jobs/createTask {model, input, callBackUrl}
  K-->>API: {code:200, data:{taskId}}
  API-->>UI: {run_id, status:"generating"}
  K-->>API: callback /api/generator/webhooks/kie (o polling recordInfo)
  API->>K: GET /api/v1/jobs/recordInfo?taskId=
  API->>S: descarga resultUrls → generations/{user}/{run}/
  UI->>API: GET /api/generator/runs/:id (polling 3 s)
```
- kie.ai (verificado en docs.kie.ai): `Authorization: Bearer <key>`; tareas asíncronas; errores con **HTTP 200 + `code`** en el body (comprobar siempre `code`); límite 20 creaciones/10 s por cuenta; medios 14 días. Campos exactos de `input` por modelo: **por verificar** en cada página de modelo. Veo/Runway pueden tener endpoints propios (**por verificar**).
- Claude no espera al render: tras `createTask` el run queda `generating`; callback o cron de polling cierra.

## Endpoints (implementados por Backend+AI)
`GET/POST /api/generator/presets`, `POST /api/generator/runs`, `GET /api/generator/runs/:id`, `POST /api/generator/webhooks/kie`, `GET/POST/DELETE /api/keys` (BYOK).

## Tablas
`user_api_keys` (ciphertext/iv/key_version/last4), `presets`, `preset_files`, `generations` (0001, 0003), Storage bucket privado.

## Errores
Key kie.ai inválida (401) → run `failed` "revisa tu API key"; sin créditos kie.ai (código por verificar) → mensaje claro; 429 → reintento con backoff; timeout >15 min → `failed`; Claude sin tool_use → reintento 1 vez con instrucción explícita.

## Criterios de aceptación
- [ ] Key guardada nunca vuelve al navegador (solo last4).
- [ ] Preset de ejemplo genera 1 imagen y 1 vídeo guardados en Storage.
- [ ] Callback con taskId desconocido → 404 sin efectos.
- [ ] Coste/tokens registrados en `generations`.
