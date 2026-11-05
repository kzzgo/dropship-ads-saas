"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from "react";

export const TILT_MAX_DEG = 4;

type TiltOptions = { max?: number; perspective?: number; glare?: boolean };

/**
 * Cálculo puro del tilt. `px`/`py` son la posición del puntero normalizada (0..1).
 * rx/ry se limitan a ±max (máx. forzado a TILT_MAX_DEG) y son 0 en el centro.
 */
export function computeTilt(px: number, py: number, max: number = TILT_MAX_DEG) {
  const m = Math.min(Math.max(max, 0), TILT_MAX_DEG);
  const clamp = (v: number) => Math.min(Math.max(v, -m), m);
  // `+ 0` evita -0 en el centro.
  return {
    rx: clamp((0.5 - py) * 2 * m) + 0,
    ry: clamp((px - 0.5) * 2 * m) + 0,
  };
}

/** El tilt solo se activa con puntero fino con hover, sin reduced-motion y con ratón. */
export function isTiltEnabled(opts: { fine: boolean; reduceMotion: boolean; pointerType?: string }) {
  return opts.fine && !opts.reduceMotion && (opts.pointerType === undefined || opts.pointerType === "mouse");
}

type TiltTarget = Pick<HTMLElement, "style" | "dataset">;

/** Devuelve la card a plano (se anima con la transición CSS). */
export function resetTilt(el: TiltTarget) {
  el.dataset.tilting = "false";
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
}

export function useTilt<T extends HTMLElement>({ max = TILT_MAX_DEG, perspective = 900, glare = true }: TiltOptions = {}) {
  const ref = useRef<T | null>(null);
  const frame = useRef<number | null>(null);
  const fine = useRef(false);
  const reduce = useRef(false);

  useEffect(() => {
    const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      fine.current = fineMq.matches;
      reduce.current = reduceMq.matches;
    };
    update();
    fineMq.addEventListener("change", update);
    reduceMq.addEventListener("change", update);
    return () => {
      fineMq.removeEventListener("change", update);
      reduceMq.removeEventListener("change", update);
    };
  }, []);

  const cancel = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  };

  const onPointerMove = useCallback(
    (e: PointerEvent<T>) => {
      const el = ref.current;
      if (!el || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      cancel();
      frame.current = requestAnimationFrame(() => {
        if (glare) {
          el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        }
        if (!isTiltEnabled({ fine: fine.current, reduceMotion: reduce.current, pointerType: e.pointerType })) return;
        const { rx, ry } = computeTilt(px, py, max);
        el.dataset.tilting = "true";
        el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      });
    },
    [glare, max],
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    cancel();
    if (!el) return;
    resetTilt(el);
  }, []);

  useEffect(() => cancel, []);

  const style = { "--perspective": `${perspective}px` } as CSSProperties;
  return { ref, onPointerMove, onPointerLeave, style };
}
