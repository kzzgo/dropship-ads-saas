/**
 * Estado compartido (mutable, fuera de React) entre la timeline GSAP del hero y el canvas de filamentos.
 * GSAP escribe; el canvas lee en cada frame. Valores por defecto = estado final (SSR, reduced-motion).
 *  - conv:   0 → 1, convergencia de los filamentos hacia el foco.
 *  - lime:   0 → 1, intensidad de la luz lima en el foco.
 *  - scroll: 0 → 1, progreso del scroll a través del hero (la esfera se abre y se apaga).
 */
export const heroState = { conv: 1, lime: 1, scroll: 0 };
