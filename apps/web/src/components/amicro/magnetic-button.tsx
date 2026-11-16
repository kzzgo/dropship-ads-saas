"use client";

import { useEffect, type RefObject } from "react";
import { useSpring } from "motion/react";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

/**
 * Tirón magnético de Amicro (MagneticButton) adaptado como hook: aplica el desplazamiento
 * con spring directamente sobre el elemento (`transform`), sin wrapper. Así no cambia el
 * layout, ni `asChild`/`Slot`, ni el foco/teclado/click del botón.
 * Off con reduced-motion y con puntero no fino (se comprueba en vivo) o `active=false`.
 */
export function useMagnetic(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  { range = 56, strength = 0.3 }: { range?: number; strength?: number } = {},
) {
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.5 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.5 });

  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const fine = window.matchMedia(FINE);
    const reduce = window.matchMedia(REDUCE);

    const paint = () => {
      const px = x.get();
      const py = y.get();
      el.style.transform =
        Math.abs(px) < 0.05 && Math.abs(py) < 0.05 && x.getVelocity() === 0
          ? ""
          : `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
    };
    const offX = x.on("change", paint);
    const offY = y.on("change", paint);

    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches) {
        x.set(0);
        y.set(0);
        return;
      }
      const r = el.getBoundingClientRect();
      const inside =
        e.clientX > r.left - range && e.clientX < r.right + range &&
        e.clientY > r.top - range && e.clientY < r.bottom + range;
      if (!inside) {
        x.set(0);
        y.set(0);
        return;
      }
      // r incluye el desplazamiento actual: se resta para apuntar al centro de reposo.
      const cx = r.left + r.width / 2 - x.get();
      const cy = r.top + r.height / 2 - y.get();
      x.set((e.clientX - cx) * strength);
      y.set((e.clientY - cy) * strength);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      offX();
      offY();
      x.jump(0);
      y.jump(0);
      el.style.transform = "";
    };
  }, [active, range, strength, ref, x, y]);
}
