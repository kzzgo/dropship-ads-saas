"use client";

import { useEffect, useRef } from "react";

/**
 * Esfera 3D abstracta de filamentos luminosos (canvas 2D, sin dependencias):
 * - Filamentos = círculos máximos que convergen en dos polos (el "pellizco" lima, como en la referencia)
 *   + círculos pequeños en ejes aleatorios (red fina) + silueta tenue.
 * - Rotación lenta, flotación sutil, parallax con el ratón (suavizado) y luz que respira con dos senos
 *   de periodo incomensurable (sin loop evidente).
 * - Pausa fuera de viewport / pestaña oculta. `prefers-reduced-motion`: un único frame estático.
 * Decorativa (`aria-hidden`); nunca interactiva.
 */
type V3 = [number, number, number];
/** `pts`: x, y, z, pole (|x|^6) por punto, en un Float32Array plano. */
type Filament = { pts: Float32Array; w: number };

const LIME_LEVELS = 12;
const GREY_RGB = "rgb(235,240,235)";
const LIME_RGB = Array.from({ length: LIME_LEVELS + 1 }, (_, i) => {
  const l = i / LIME_LEVELS;
  return `rgb(${Math.round(235 - 35 * l)},255,${Math.round(235 - 166 * l)})`;
});
const SPARKS = (() => {
  const r = rng(11);
  const o: number[] = [];
  for (let i = 0; i < 70; i++) o.push(r() * Math.PI * 2, 0.3 + r() * 0.6, 0.9 + r() * 0.1);
  return o;
})();
const FRAME_MS = 1000 / 40; // tope ~40 fps

function pack(pts: V3[]): Float32Array {
  const out = new Float32Array(pts.length * 4);
  pts.forEach(([x, y, z], i) => {
    out.set([x, y, z, Math.pow(Math.abs(x), 6)], i * 4);
  });
  return out;
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function build(): Filament[] {
  const r = rng(7);
  const out: Filament[] = [];
  const SEG = 60;
  // Máximos que pasan por los polos ±X (pellizco): giran alrededor del eje X.
  const N_POLE = 48;
  for (let i = 0; i < N_POLE; i++) {
    const phi = Math.PI * Math.pow(i / N_POLE, 1.3); // más densos hacia el plano horizontal
    const tilt = 0.12; // inclinación leve del haz
    const pts: V3[] = [];
    for (let k = 0; k <= SEG; k++) {
      const t = (k / SEG) * Math.PI * 2;
      const x = Math.cos(t);
      const y = Math.sin(t) * Math.cos(phi);
      const z = Math.sin(t) * Math.sin(phi);
      pts.push([x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)]);
    }
    out.push({ pts: pack(pts), w: 0.8 });
  }
  // Círculos pequeños / máximos en ejes aleatorios (red).
  for (let i = 0; i < 40; i++) {
    let ax: V3 = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
    const n = Math.hypot(...ax) || 1;
    ax = [ax[0] / n, ax[1] / n, ax[2] / n];
    const h = (r() * 2 - 1) * 0.85; // altura del círculo sobre el eje
    const rad = Math.sqrt(1 - h * h);
    // base ortonormal u,v ⟂ ax
    const ref: V3 = Math.abs(ax[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u: V3 = [ax[1] * ref[2] - ax[2] * ref[1], ax[2] * ref[0] - ax[0] * ref[2], ax[0] * ref[1] - ax[1] * ref[0]];
    const un = Math.hypot(...u);
    u = [u[0] / un, u[1] / un, u[2] / un];
    const v: V3 = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
    const pts: V3[] = [];
    for (let k = 0; k <= SEG; k++) {
      const t = (k / SEG) * Math.PI * 2;
      const c = Math.cos(t) * rad;
      const s = Math.sin(t) * rad;
      pts.push([ax[0] * h + u[0] * c + v[0] * s, ax[1] * h + u[1] * c + v[1] * s, ax[2] * h + u[2] * c + v[2] * s]);
    }
    out.push({ pts: pack(pts), w: 0.22 });
  }
  return out;
}

export function FilamentSphere({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const canvas = cv.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const fil = build();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const yaw = -Math.PI / 2 + 0.08;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const r = el.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw(performance.now());
    };

    const draw = (now: number) => {
      const t = (now - t0) / 1000;
      const still = reduce.matches;
      if (!still) {
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
      }
      // El eje del pellizco (±X) mira casi al espectador; la esfera gira sobre ese eje (spin) y respira en yaw.
      const spin = still ? 0.4 : t * 0.055;
      const ry = yaw + (still ? 0 : Math.sin(t * 0.09) * 0.12) + mouse.x * 0.35;
      const cs = Math.cos(spin), sn = Math.sin(spin);
      const rx = 0 + (still ? 0 : Math.sin(t * 0.13) * 0.04) + mouse.y * 0.25;
      const float = still ? 0 : Math.sin(t * 0.45) * 0.012;
      // luz: dos senos incomensurables (sin periodo evidente), amplitud mínima
      const light = still ? 1 : 0.88 + 0.07 * Math.sin(t * 0.31) + 0.05 * Math.sin(t * 0.173 + 1.3);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.46;
      const cx = w / 2 + mouse.x * R * 0.05;
      const cy = h / 2 + (float + mouse.y * 0.03) * R;
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      const fx = cx + Math.cos(ry) * R, fy = cy + Math.sin(ry) * Math.sin(rx) * R; // polo +X proyectado (foco)
      const cyw = Math.cos(ry), syw = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);

      // Sin asignaciones por frame: colores precomputados (LIME_RGB), alfa vía globalAlpha y coords en buffers.
      for (let fi = 0; fi < fil.length; fi++) {
        const f = fil[fi];
        const P = f.pts;
        const n = P.length / 4; // x, y, z, pole por punto
        let px0 = 0, py0 = 0;
        for (let k = 0; k < n; k++) {
          const o = k * 4;
          const x0 = P[o], y0 = P[o + 1], z0 = P[o + 2];
          const ys = y0 * cs - z0 * sn;
          const zs = y0 * sn + z0 * cs;
          const x1 = x0 * cyw + zs * syw;
          const z1 = -x0 * syw + zs * cyw;
          const y2 = ys * cxr - z1 * sxr;
          const z2 = ys * sxr + z1 * cxr;
          const persp = 1 / (1 - z2 * 0.18);
          const sx = cx + x1 * R * persp;
          const sy = cy + y2 * R * persp;
          if (k > 0) {
            const depth = (z2 + 1) / 2; // 0 atrás … 1 delante
            const a = (0.035 + 0.36 * depth * depth) * light * f.w;
            // lima SOLO junto al foco central (distancia en pantalla), blanco/gris en el resto
            const dx = (sx - fx) / R, dy = (sy - fy) / R;
            const near = 1 - Math.sqrt(dx * dx + dy * dy) / 0.16;
            const lime = near > 0 ? near * near * depth : 0;
            if (lime > 0.06) {
              ctx.strokeStyle = LIME_RGB[Math.min(LIME_LEVELS, Math.round(lime * LIME_LEVELS))];
              ctx.globalAlpha = Math.min(1, a + lime * 0.4 * light);
            } else {
              ctx.strokeStyle = GREY_RGB;
              ctx.globalAlpha = a;
            }
            ctx.lineWidth = 0.5 + depth * 0.3;
            ctx.beginPath();
            ctx.moveTo(px0, py0);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }
          px0 = sx;
          py0 = sy;
        }
      }
      ctx.globalAlpha = 1;

      // limbo fino y brillante + puntos (como la referencia) + destello horizontal lima en el foco
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgb(245,245,245)";
      for (let i = 0; i < SPARKS.length; i += 3) {
        const ang = SPARKS[i] + (still ? 0 : t * 0.02);
        ctx.globalAlpha = SPARKS[i + 1] * light;
        ctx.fillRect(cx + Math.cos(ang) * R * SPARKS[i + 2] - 0.6, cy + Math.sin(ang) * R * SPARKS[i + 2] - 0.6, 1.2, 1.2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "lighter";
      const lx = fx, ly = fy;
      const core = ctx.createRadialGradient(lx, ly, 0, lx, ly, R * 0.5);
      core.addColorStop(0, `rgba(235,255,170,${0.55 * light})`);
      core.addColorStop(0.2, `rgba(200,255,69,${0.2 * light})`);
      core.addColorStop(1, "rgba(200,255,69,0)");
      ctx.save();
      ctx.translate(lx, ly);
      ctx.scale(2.3, 0.032); // lente horizontal estrecha
      ctx.translate(-lx, -ly);
      ctx.fillStyle = core;
      ctx.fillRect(lx - R, ly - R, R * 2, R * 2);
      ctx.restore();
      const pt = ctx.createRadialGradient(lx, ly, 0, lx, ly, R * 0.022);
      pt.addColorStop(0, `rgba(255,255,255,${0.9 * light})`);
      pt.addColorStop(1, "rgba(200,255,69,0)");
      ctx.fillStyle = pt;
      ctx.fillRect(lx - R * 0.05, ly - R * 0.05, R * 0.1, R * 0.1);
    };

    let last = 0;
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || reduce.matches) return;
      if (now - last >= FRAME_MS - 1) {
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden && !reduce.matches) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches) return;
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    const onVis = () => start();
    const onReduce = () => {
      mouse.tx = mouse.ty = mouse.x = mouse.y = 0;
      if (reduce.matches) draw(performance.now());
      else start();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove, { passive: true });
    reduce.addEventListener("change", onReduce);
    resize();
    start();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      reduce.removeEventListener("change", onReduce);
    };
  }, []);

  return (
    <div ref={wrap} className={className} aria-hidden="true">
      <canvas ref={cv} className="block size-full" />
    </div>
  );
}
