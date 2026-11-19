Trabajas en /workspace/saas-mvp (monorepo, app en apps/web). Tarea: landing v4 §2c.
Git: git fetch; git checkout feat/landing-v4; git pull. Si origin/main avanzó y el merge no tiene conflictos, git merge origin/main (sin force-push). Si hay conflictos, aborta el merge y continúa sin él, indicándolo al final.
Lee y aplica AL PIE DE LA LETRA docs/_archive/design-v4/landing-v4-2c.md (en SHAs anteriores a este archivo, `docs/design/landing-v4-2c.md`; si no está en la rama, `git show origin/main:docs/_archive/design-v4/landing-v4-2c.md` o `git show origin/main:docs/design/landing-v4-2c.md`).
Requisitos:
- Quitar orb, crosshair y ribbons del hero.
- Ondas Canvas2D hero-local según spec: 28 líneas (16 en móvil), alpha 0.22 cerca / 0.06 lejos, amplitud 22px, perspectiva e interferencia, dos velocidades + ruido; máscara bajo el copy; prefers-reduced-motion = estático; pausar fuera del viewport (IntersectionObserver) y limpiar al desmontar.
- Scroll: scrub tipográfico, hero sticky con transformación de las ondas, entrada coreografiada de la franja de stats.
- Hovers de botones intactos. Logo actual intacto; NO tocar BRAND_NAME ni brand.ts.
- Precios: Starter 49 $/mes y Pro 499 $/mes (USD, mensual).
- Franja de stats: solo métricas verificables; si no hay dato, el slot se oculta. Más un bloque «Flujo ilustrativo» antes/después claramente etiquetado como ilustrativo, sin cifras inventadas, sin clientes ni promesas.
Verificación en apps/web: npm run build y npm run lint. Baseline aceptada en main: 4 errores y 8 warnings; no añadas nuevos.
Después: git commit y git push normal a feat/landing-v4. PROHIBIDO: capturas, vídeo, merge del PR, force-push, --delete-branch. No imprimas tokens ni secretos.
Al final resume: hash pusheado, resultado de build y lint (conteos), cambios y desviaciones de la spec.
