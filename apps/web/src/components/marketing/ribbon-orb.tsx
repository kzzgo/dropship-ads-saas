"use client";

import { useEffect, useRef } from "react";

/**
 * Hero: ribbons blancas que convergen en un orb con crosshair (spec §2b).
 * Canvas 2D sin dependencias, localizado al hero. Solo blancos fríos.
 * rAF pausado con pestaña oculta / fuera de vista. Reduced-motion: 1 frame.
 */

// [sx, sy, ángulo final en anillo (°), ancho pico px @1440, bend, torsión, fase]
type Def = readonly [number, number, number, number, number, number, number];

const DESKTOP: readonly Def[] = [
  [0.38, -0.08, 205, 58, 1, 1.3, 0],
  [0.6, -0.08, 218, 22, -1, 1.1, 1.7],
  [-0.03, 0.3, 188, 42, -1, 1.0, 1.2],
  [-0.03, 0.62, 176, 28, 1, 1.1, 5.0],
  [-0.03, 0.84, 165, 62, 1, 1.5, 2.1],
  [0.3, 1.08, 148, 46, -1, 1.2, 3.0],
  [1.06, 0.55, 352, 22, 1, 0.8, 4.0],
];
const MOBILE: readonly Def[] = [
  [-0.05, 0.5, 192, 32, -1, 1.0, 1.2],
  [-0.05, 0.98, 160, 42, 1, 1.4, 2.1],
  [0.28, 1.08, 140, 34, -1, 1.2, 3.0],
  [1.06, 0.66, 352, 24, 1, 0.8, 4.0],
];

type Ribbon = {
  d: Def;
  period: number;
  xs: Float32Array;
  ys: Float32Array;
  nx: Float32Array;
  ny: Float32Array;
  ww: Float32Array;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function RibbonOrb({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let mobile = false;
    let top = 0; // y del hero en el documento
    let left = 0;
    let bx = 0; // posición base del nodo
    let by = 0;
    let ribbons: Ribbon[] = [];
    let POINTS = 48;
    let mx = -9999;
    let my = -9999;
    let tx = -9999;
    let ty = -9999;
    let scrollY = window.scrollY;
    let raf = 0;
    let inView = true;
    let start = 0;

    const build = () => {
      const defs = mobile ? MOBILE : DESKTOP;
      POINTS = mobile ? 32 : 48;
      ribbons = defs.map((d, i) => ({
        d,
        period: 6 + (i % 4),
        xs: new Float32Array(POINTS + 1),
        ys: new Float32Array(POINTS + 1),
        nx: new Float32Array(POINTS + 1),
        ny: new Float32Array(POINTS + 1),
        ww: new Float32Array(POINTS + 1),
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      top = r.top + window.scrollY * (reduced ? 1 : 0.82);
      left = r.left;
      const wasMobile = mobile;
      mobile = w < 768;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bx = mobile ? w * 0.5 : w * 0.76;
      by = mobile ? h * 0.72 : h * 0.48;
      if (!ribbons.length || wasMobile !== mobile) build();
    };

    const draw = (t: number) => {
      const intro = reduced ? 1 : 1 - Math.pow(1 - clamp01((t - start) / 2.4), 3);
      const breath = reduced ? 1 : Math.sin((t / 5.5) * Math.PI * 2);
      const sPhase = reduced ? 0 : scrollY * 0.0008;

      if (tx > -9000) {
        mx += (tx - mx) * 0.07;
        my += (ty - my) * 0.07;
      } else {
        mx = bx;
        my = by;
      }
      const ox = clamp01(0.5 + (mx - bx) / (w * 2)) * 16 - 8;
      const oy = clamp01(0.5 + (my - by) / (h * 2)) * 16 - 8;
      const nodeX = bx + (reduced ? 0 : ox);
      const nodeY = by + (reduced ? 0 : oy);
      const ringR = (mobile ? 48 : 64) * (1 + 0.02 * breath);
      const scale = Math.min(1.15, Math.max(0.6, w / 1440));

      ctx.clearRect(0, 0, w, h);

      // ---- ribbons (aditivo: los cruces brillan) ----
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const R = 180;

      for (let i = 0; i < ribbons.length; i++) {
        const rb = ribbons[i];
        const [sxN, syN, angD, W, bend, tf, ph] = rb.d;
        const p0x = sxN * w;
        const p0y = syN * h;
        const phi = (angD * Math.PI) / 180;
        const dx = Math.cos(phi);
        const dy = Math.sin(phi);
        const p3x = nodeX + dx * ringR;
        const p3y = nodeY + dy * ringR;
        const dist = Math.hypot(nodeX - p0x, nodeY - p0y);
        const sw = reduced ? 0 : Math.sin(t * 0.35 + ph + sPhase * 2);
        const sw2 = reduced ? 0 : Math.cos(t * 0.28 + ph * 1.3);
        // normal de la cuerda
        const cx = (nodeX - p0x) / dist;
        const cy = (nodeY - p0y) / dist;
        const px = -cy;
        const py = cx;
        const p1x = p0x + (nodeX - p0x) * 0.38 + px * bend * dist * (0.16 + 0.04 * sw);
        const p1y = p0y + (nodeY - p0y) * 0.38 + py * bend * dist * (0.16 + 0.04 * sw);
        const p2x = p3x + dx * dist * 0.3 + -dy * -bend * dist * 0.05 * sw2;
        const p2y = p3y + dy * dist * 0.3 + dx * -bend * dist * 0.05 * sw2;

        const { xs, ys, nx, ny, ww } = rb;
        for (let j = 0; j <= POINTS; j++) {
          const u = j / POINTS;
          const v = 1 - u;
          const a = v * v * v;
          const b = 3 * v * v * u;
          const c = 3 * v * u * u;
          const e = u * u * u;
          let x = a * p0x + b * p1x + c * p2x + e * p3x;
          let y = a * p0y + b * p1y + c * p2y + e * p3y;
          let tx2 = 3 * (v * v * (p1x - p0x) + 2 * v * u * (p2x - p1x) + u * u * (p3x - p2x));
          let ty2 = 3 * (v * v * (p1y - p0y) + 2 * v * u * (p2y - p1y) + u * u * (p3y - p2y));
          const tl = Math.hypot(tx2, ty2) || 1;
          tx2 /= tl;
          ty2 /= tl;
          // cursor: curva ≤ 24 px hacia el puntero
          if (!reduced) {
            const ddx = mx - x;
            const ddy = my - y;
            const d = Math.hypot(ddx, ddy);
            if (d < R && d > 0.001) {
              const f = 1 - d / R;
              const k = Math.min(24 * f * f, d * 0.6) / d;
              x += ddx * k;
              y += ddy * k;
            }
          }
          xs[j] = x;
          ys[j] = y;
          nx[j] = -ty2;
          ny[j] = tx2;
          const env = Math.sin(Math.PI * Math.pow(u, 0.65));
          const tw = 0.16 + 0.84 * Math.abs(Math.cos(tf * Math.PI * u * 1.6 + ph + (reduced ? 0 : t * 0.12)));
          ww[j] = (W * 1.3 * scale * env * tw + 2.5 * u) * 0.5; // semiancho
        }

        const gF = ctx.createLinearGradient(p0x, p0y, p3x, p3y);
        gF.addColorStop(0, "rgba(235,240,255,0)");
        gF.addColorStop(0.2, `rgba(235,240,255,${0.09 * intro})`);
        gF.addColorStop(0.55, `rgba(240,244,255,${0.17 * intro})`);
        gF.addColorStop(1, `rgba(245,247,255,${0.04 * intro})`);
        const gE = ctx.createLinearGradient(p0x, p0y, p3x, p3y);
        gE.addColorStop(0, "rgba(235,240,255,0)");
        gE.addColorStop(0.2, `rgba(235,240,255,${0.12 * intro})`);
        gE.addColorStop(0.65, `rgba(240,244,255,${0.5 * intro})`);
        gE.addColorStop(1, `rgba(250,251,255,${0.95 * intro})`);

        // cuerpo
        ctx.beginPath();
        for (let j = 0; j <= POINTS; j++) {
          const X = xs[j] + nx[j] * ww[j];
          const Y = ys[j] + ny[j] * ww[j];
          if (j === 0) ctx.moveTo(X, Y);
          else ctx.lineTo(X, Y);
        }
        for (let j = POINTS; j >= 0; j--) {
          ctx.lineTo(xs[j] - nx[j] * ww[j], ys[j] - ny[j] * ww[j]);
        }
        ctx.closePath();
        ctx.fillStyle = gF;
        ctx.fill();

        // bordes
        ctx.lineWidth = 1;
        ctx.strokeStyle = gE;
        for (let s = -1; s <= 1; s += 2) {
          ctx.beginPath();
          for (let j = 0; j <= POINTS; j++) {
            const X = xs[j] + nx[j] * ww[j] * s;
            const Y = ys[j] + ny[j] * ww[j] * s;
            if (j === 0) ctx.moveTo(X, Y);
            else ctx.lineTo(X, Y);
          }
          ctx.stroke();
        }

        // fibras internas que fluyen hacia el nodo
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = 0.4;
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          for (let j = 0; j <= POINTS; j++) {
            const u = j / POINTS;
            const off = k * 0.5 + 0.12 * Math.sin(u * 7 - (reduced ? 0 : t * 1.1) + k * 2 + ph);
            const X = xs[j] + nx[j] * ww[j] * off;
            const Y = ys[j] + ny[j] * ww[j] * off;
            if (j === 0) ctx.moveTo(X, Y);
            else ctx.lineTo(X, Y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // eje luminoso central: se intensifica hacia el nodo
        ctx.strokeStyle = gE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let j = 0; j <= POINTS; j++) {
          if (j === 0) ctx.moveTo(xs[j], ys[j]);
          else ctx.lineTo(xs[j], ys[j]);
        }
        ctx.stroke();

        // pulso de luz que viaja hacia el orb
        if (!reduced) {
          const fu = ((t + ph * 1.3) / rb.period + sPhase) % 1;
          const j1 = Math.floor(fu * POINTS);
          const j0 = Math.max(0, j1 - Math.round(POINTS * 0.16));
          const fade = Math.sin(Math.PI * fu) * intro;
          ctx.strokeStyle = `rgba(255,255,255,${0.55 * fade})`;
          ctx.lineWidth = 1.5;
          for (let s = -1; s <= 1; s += 2) {
            ctx.beginPath();
            for (let j = j0; j <= j1; j++) {
              const X = xs[j] + nx[j] * ww[j] * s;
              const Y = ys[j] + ny[j] * ww[j] * s;
              if (j === j0) ctx.moveTo(X, Y);
              else ctx.lineTo(X, Y);
            }
            ctx.stroke();
          }
          const hx = xs[j1];
          const hy = ys[j1];
          const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 14);
          hg.addColorStop(0, `rgba(255,255,255,${0.22 * fade})`);
          hg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = hg;
          ctx.fillRect(hx - 14, hy - 14, 28, 28);
        }
      }
      ctx.globalCompositeOperation = "source-over";

      // ---- orb ----
      const glowR = (mobile ? 100 : 130) * (1 + 0.06 * (breath * 0.5 + 0.5));
      const g = ctx.createRadialGradient(nodeX, nodeY, ringR * 0.6, nodeX, nodeY, glowR);
      g.addColorStop(0, `rgba(245,245,255,${0.16 * intro})`);
      g.addColorStop(0.45, `rgba(235,240,255,${0.05 * intro})`);
      g.addColorStop(1, "rgba(245,245,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, glowR, 0, Math.PI * 2);
      ctx.fill();

      // disco tenue exterior
      ctx.fillStyle = `rgba(245,247,255,${0.03 * intro})`;
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, glowR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // crosshair: vertical largo con fade, horizontal corto
      const vh = glowR * 2.4;
      const cv = ctx.createLinearGradient(0, nodeY - vh, 0, nodeY + vh);
      cv.addColorStop(0, "rgba(245,245,255,0)");
      cv.addColorStop(0.5, `rgba(245,245,255,${0.34 * intro})`);
      cv.addColorStop(1, "rgba(245,245,255,0)");
      ctx.strokeStyle = cv;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(nodeX + 0.5, nodeY - vh);
      ctx.lineTo(nodeX + 0.5, nodeY + vh);
      ctx.stroke();
      const hh = glowR * 1.6;
      const ch = ctx.createLinearGradient(nodeX - hh, 0, nodeX + hh, 0);
      ch.addColorStop(0, "rgba(245,245,255,0)");
      ch.addColorStop(0.5, `rgba(245,245,255,${0.2 * intro})`);
      ch.addColorStop(1, "rgba(245,245,255,0)");
      ctx.strokeStyle = ch;
      ctx.beginPath();
      ctx.moveTo(nodeX - hh, nodeY + 0.5);
      ctx.lineTo(nodeX + hh, nodeY + 0.5);
      ctx.stroke();

      // interior oscuro
      ctx.fillStyle = "rgba(0,0,0,0.94)";
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, ringR - 1, 0, Math.PI * 2);
      ctx.fill();
      const ig = ctx.createRadialGradient(nodeX, nodeY, 0, nodeX, nodeY, ringR);
      ig.addColorStop(0, `rgba(245,247,255,${0.04 * intro * (1 + 0.15 * breath)})`);
      ig.addColorStop(1, "rgba(245,247,255,0)");
      ctx.fillStyle = ig;
      ctx.fill();

      // anillos
      ctx.strokeStyle = `rgba(250,251,255,${0.7 * intro})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(245,245,255,${0.3 * intro})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, ringR - 6, 0, Math.PI * 2);
      ctx.stroke();

      // 8 ticks
      ctx.strokeStyle = `rgba(245,245,255,${0.3 * intro})`;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + (reduced ? 0 : t * 0.04);
        const c = Math.cos(a);
        const s = Math.sin(a);
        ctx.moveTo(nodeX + c * (ringR + 6), nodeY + s * (ringR + 6));
        ctx.lineTo(nodeX + c * (ringR + 12), nodeY + s * (ringR + 12));
      }
      ctx.stroke();

      // puntos brillantes cardinales
      ctx.fillStyle = `rgba(255,255,255,${0.95 * intro})`;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 2;
        const r = k % 2 === 0 ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(nodeX + Math.cos(a) * ringR, nodeY + Math.sin(a) * ringR, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // núcleo
      const coreR = (mobile ? 11 : 15) * (1 + 0.04 * breath);
      const c = ctx.createRadialGradient(nodeX, nodeY, 0, nodeX, nodeY, coreR * 2.2);
      c.addColorStop(0, `rgba(255,255,255,${0.3 * intro})`);
      c.addColorStop(0.45, `rgba(255,255,255,${0.08 * intro})`);
      c.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(nodeX, nodeY, coreR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // polvo frío muy sutil
      ctx.fillStyle = "rgba(245,247,255,0.09)";
      const n = mobile ? 8 : 16;
      for (let i = 0; i < n; i++) {
        const X = (Math.sin(i * 12.1 + (reduced ? 0 : t * 0.05)) * 0.5 + 0.5) * w;
        const Y = (Math.cos(i * 7.7 + (reduced ? 0 : t * 0.04)) * 0.5 + 0.5) * h;
        ctx.fillRect(X, Y, 1.2, 1.2);
      }
    };

    // scroll: el hero se desplaza más despacio y se desvanece (solo transform/opacity)
    const applyScroll = () => {
      const p = clamp01(scrollY / (h || 1));
      canvas.style.transform = `translate3d(0,${(scrollY * 0.18).toFixed(1)}px,0)`;
      canvas.style.opacity = String(1 - p * 0.9);
    };

    const loop = (now: number) => {
      const t = now / 1000;
      if (!start) start = t;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      if (reduced) return;
      if (!document.hidden && inView) {
        if (!raf) raf = requestAnimationFrame(loop);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onPointer = (e: PointerEvent) => {
      tx = e.clientX - left;
      ty = e.clientY + window.scrollY - top;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
      applyScroll();
    };
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduced) draw(0);
      }, 120);
    };

    resize();
    draw(0);
    window.addEventListener("resize", onResize, { passive: true });
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", sync);
      applyScroll();
    }
    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      sync();
    });
    io.observe(canvas);
    sync();

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className}
    />
  );
}
