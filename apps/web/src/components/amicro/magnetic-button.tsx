/* Amicro (MIT) — https://github.com/Subhan-code/Amicro--Micro-transitions- @ 73a6d5c2b28b30ad6f6d98550bb6175cbf51132b */
import { animate, motionValue } from "motion/react";

/**
 * Tirón magnético de Amicro (MagneticButton) adaptado como función imperativa (sin hook ni wrapper):
 * aplica el desplazamiento con spring directamente sobre el elemento (`transform`), así no cambia el
 * layout, ni `asChild`/`Slot`, ni el foco/teclado/click. Este módulo es el único que importa `motion`
 * para el botón y se carga con `import()` solo desde las variantes `action`/`lime`.
 * Devuelve el cleanup (quita listeners y deja `transform` vacío).
 */
export function attachMagnetic(
  el: HTMLElement,
  { range = 20, strength = 0.25, max = 8 }: { range?: number; strength?: number; max?: number } = {},
): () => void {
  const x = motionValue(0);
  const y = motionValue(0);
  const spring = { type: "spring", stiffness: 220, damping: 18, mass: 0.5 } as const;
  let ax: { stop(): void } | undefined;
  let ay: { stop(): void } | undefined;
  // Rect cacheado (viewport) del botón EN REPOSO; se refresca en pointerenter/scroll/resize.
  let rect: DOMRect | null = null;
  let hot = false;

  const paint = () => {
    const px = x.get();
    const py = y.get();
    el.style.transform =
      Math.abs(px) < 0.05 && Math.abs(py) < 0.05
        ? ""
        : `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
  };
  const offX = x.on("change", paint);
  const offY = y.on("change", paint);

  const to = (tx: number, ty: number) => {
    ax?.stop();
    ay?.stop();
    ax = animate(x, tx, spring);
    ay = animate(y, ty, spring);
  };
  const rest = () => {
    hot = false;
    to(0, 0);
  };
  const measure = () => {
    // getBoundingClientRect incluye el desplazamiento actual: se resta para obtener el reposo.
    const r = el.getBoundingClientRect();
    rect = new DOMRect(r.left - x.get(), r.top - y.get(), r.width, r.height);
  };
  const clamp = (v: number) => Math.max(-max, Math.min(max, v));

  const onEnter = () => {
    measure();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (!rect) measure();
    const r = rect!;
    const inside =
      e.clientX > r.left - range && e.clientX < r.right + range &&
      e.clientY > r.top - range && e.clientY < r.bottom + range;
    if (!inside) {
      if (hot) rest();
      return;
    }
    hot = true;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    to(clamp((e.clientX - cx) * strength), clamp((e.clientY - cy) * strength));
  };
  const invalidate = () => {
    rect = null;
  };

  // pointerenter solo salta dentro del botón; el rango exterior se mide con el rect cacheado la primera vez.
  el.addEventListener("pointerenter", onEnter);
  el.addEventListener("pointerleave", invalidate);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", invalidate, { passive: true, capture: true });
  window.addEventListener("resize", invalidate, { passive: true });
  return () => {
    el.removeEventListener("pointerenter", onEnter);
    el.removeEventListener("pointerleave", invalidate);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", invalidate, { capture: true });
    window.removeEventListener("resize", invalidate);
    offX();
    offY();
    ax?.stop();
    ay?.stop();
    el.style.transform = "";
  };
}
