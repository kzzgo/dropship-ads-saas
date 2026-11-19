Trabajas en /workspace/saas-landing-v4 (git worktree de kzzgo/dropship-ads-saas, rama feat/landing-v4, PR #35, último commit 0280093). La app está en apps/web.

NO toques /workspace/saas-mvp: ese worktree está en chore/cleanup-2026-11-10 (PR #43) y debe quedar intacto. No hagas checkout ahí ni cambies archivos de ese path.

Git: git fetch; confirma que estás en feat/landing-v4; git pull --ff-only. Si origin/main avanzó y el merge no tiene conflictos, git merge origin/main (sin force-push). Si hay conflictos, aborta el merge y continúa sobre feat/landing-v4, indicándolo al final.

Tarea: landing v4 pasada "e" según feedback de k sobre 0280093. Objetivo visual: minimalista y lowkey como desmodus.co.

1) Partículas sutiles de la primera versión. k las prefiere a las ondas actuales. Busca en el historial de feat/landing-v4 el fondo de partículas anterior (antes de 5f0f2c0 / alrededor de 683024e; particle-network.tsx existió p. ej. en 56d2964 y cc60802). Restaura o reutiliza ese efecto sutil (Canvas 2D, no un sistema denso ni ruidoso). No reintroduzcas el orbe.

2) Las ondas actuales (malla densa con bloom, rejilla en perspectiva, scanline y nodos en fx/hero-waves.tsx) hay que arreglarlas YA: deben ser ribbons sutiles y elegantes estilo desmodus, NO un efecto potente a pantalla completa. Lee la imagen de referencia con la herramienta Read: /workspace/screenshots/k-refs/desmodus-ribbons.png (si faltara, usa /workspace/desmodus-waves-ref.png; es el mismo recorte del hero de desmodus.co). Pocas ribbons finas, opacidad baja, movimiento lento, paleta blanco/negro con glows blancos (verde metálico solo en botones variant="action"). Respeta prefers-reduced-motion (frame estático), pausa fuera del viewport/pestaña oculta, limpia al desmontar, barato en GPU (DPR máx. 2, 60 fps, Canvas2D o WebGL ligero sin dependencias nuevas). Máscara bajo el copy para que siga siendo legible. En la referencia hay un orbe: IGNÓRALO, no implementes ningún orbe en ningún sitio.

3) Quita la tipografía gigante Detecta / Decide / Actúa con scrub de #producto (apps/web/src/components/marketing/producto.tsx). Sustitúyela por tarjetas chulas e interactivas, sin exagerar, que cubran las mismas tres ideas. Hover sutil (tilt / glow / reveal), no caps ni movimiento agresivo. Respeta reduced-motion.

4) Mantén EXACTOS los hovers de los botones que ya hay. Nada de orbe.

5) Stats (flujo-metricas.tsx y alrededores): muestra solo hechos de producto verificables contra el código (p. ej. BYOK, fuentes de ads que el repo soporta de verdad, número de presets si es real, etc.). Verifica cada dato en el código y no inventes cifras ni clientes. No esperes métricas reales de k. Añade un ejemplo de mejora de una tienda claramente marcado como ilustrativo (p. ej. «Ejemplo ilustrativo»). Revisa el copy «Señales de Meta, TikTok y Google» en #producto: solo debe afirmar fuentes que el producto soporte de verdad hoy (pista: el buscador y los adapters; ads/page.tsx y ad-filters.tsx indican el alcance real). Ajústalo si sobreclama. En el resumen final lista cada hecho usado y en qué archivo lo verificaste, y la decisión de copy de #producto.

6) Marca: blanco y negro con glows; verde metálico solo en botones de acción. NO toques BRAND_NAME, brand.ts ni el logo (el logo sigue pendiente del OK de k). Precios intactos: Starter 49 $/mes y Pro 499 $/mes (USD).

Verificación en apps/web, igual que CI (.github/workflows/ci.yml, job frontend):
  npx tsc --noEmit
  npx vitest run
  npm run lint   # baseline aceptada: 4 errores y 8 warnings; no la empeores
  NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co \
  NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
  NEXT_PUBLIC_APP_URL=http://localhost:3000 \
  NEXT_PUBLIC_USE_MOCKS=true \
  npm run build
Si faltan node_modules en este worktree, npm ci en apps/web (no uses los de /workspace/saas-mvp: esa rama tiene otro lockfile).

Después: git commit y git push normal a origin feat/landing-v4. PROHIBIDO: capturas, vídeo, merge del PR #35, force-push, --delete-branch. No imprimas tokens ni secretos.

Al final resume: hash pusheado, resultado de tsc / vitest (N passed) / lint (conteos) / build, qué cambió (ribbons, partículas, cards, hechos de stats y cómo los verificaste, decisión del copy de #producto) y cualquier desviación o problema.
