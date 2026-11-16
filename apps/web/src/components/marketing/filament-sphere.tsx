"use client";

import { useEffect, useRef } from "react";

/**
 * Ovillo de filamentos (canvas 2D, sin dependencias ni renderer 3D):
 * - Abanico: cientos de círculos sobre la esfera que pasan todos por el foco central (polo frontal). Vistos
 *   en proyección dibujan arcos finos y curvos que convergen en el centro y se abren hasta el borde.
 * - Banda: un haz denso de círculos máximos que cruza en diagonal.
 * - Sin contorno duro: el borde solo emerge de la densidad de hilos + un reborde parcial muy tenue.
 * - Destello lima horizontal en el foco, halo suave y un suelo tenue debajo.
 * - Rotación muy lenta sobre el eje de visión, parallax suave con el ratón y respiración de la luz.
 * - Pausa fuera de viewport / pestaña oculta. `prefers-reduced-motion`: un único frame estático.
 * Decorativa (`aria-hidden`); nunca interactiva.
 */
type V3 = [number, number, number]; // (a: hacia el espectador, b: derecha, c: abajo)
type Filament = { pts: Float32Array; w: number; band: boolean };

const SEG = 72;
const CHUNK = 6;
const LIME_LEVELS = 10;
const GREY_RGB = "rgb(236,240,236)";
const LIME_RGB = Array.from({ length: LIME_LEVELS + 1 }, (_, i) => {
  const l = i / LIME_LEVELS;
  return `rgb(${Math.round(236 - 36 * l)},255,${Math.round(236 - 167 * l)})`;
});
const FRAME_MS = 1000 / 32;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const cross = (p: V3, q: V3): V3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const norm = (p: V3): V3 => {
  const n = Math.hypot(p[0], p[1], p[2]) || 1;
  return [p[0] / n, p[1] / n, p[2] / n];
};

/** Círculo sobre la esfera unitaria: plano n·x = d (radio √(1-d²)). */
function circle(n: V3, d: number): Float32Array {
  const ref: V3 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const e1 = norm(cross(n, ref));
  const e2 = cross(n, e1);
  const r = Math.sqrt(Math.max(0, 1 - d * d));
  const out = new Float32Array((SEG + 1) * 3);
  for (let k = 0; k <= SEG; k++) {
    const t = (k / SEG) * Math.PI * 2;
    const c = Math.cos(t) * r;
    const s = Math.sin(t) * r;
    for (let j = 0; j < 3; j++) out[k * 3 + j] = n[j] * d + e1[j] * c + e2[j] * s;
  }
  return out;
}

function build(): Filament[] {
  const r = rng(23);
  const out: Filament[] = [];
  // Abanico: círculos que pasan por el polo frontal P=(1,0,0): n·P = d.
  const N_FAN = 170;
  for (let i = 0; i < N_FAN; i++) {
    const u = r();
    const g = r();
    const jit = (r() - 0.5) * 2;
    // lóbulos: salida casi horizontal (55 %), diagonal (25 %) y resto disperso → huecos oscuros como en la referencia
    const az = u * 0 + (g < 0.55 ? Math.PI / 2 + jit * 0.5 : g < 0.8 ? Math.PI * 0.27 + jit * 0.3 : r() * Math.PI);
    const d = (r() < 0.72 ? 1 : -1) * (0.25 + 0.6 * r()); // giro asimétrico (curvatura)
    const nn = Math.sqrt(Math.max(0, 1 - d * d));
    const n: V3 = [d, Math.cos(az) * nn, Math.sin(az) * nn];
    out.push({ pts: circle(n, d), w: 0.55 + r() * 0.5, band: false });
  }
  // Banda diagonal: haz de círculos máximos por ±B (B cerca del limbo superior izquierdo).
  const B = norm([0.12, -0.97, -0.2]);
  const ref: V3 = [1, 0, 0];
  const e1 = norm(cross(B, ref));
  const e2 = cross(B, e1);
  const N_BAND = 64;
  for (let i = 0; i < N_BAND; i++) {
    const phi = 0.02 + Math.pow(i / N_BAND, 1.4) * 0.5 + (r() - 0.5) * 0.02;
    const n: V3 = [Math.cos(phi) * e1[0] + Math.sin(phi) * e2[0], Math.cos(phi) * e1[1] + Math.sin(phi) * e2[1], Math.cos(phi) * e1[2] + Math.sin(phi) * e2[2]];
    out.push({ pts: circle(n, 0), w: 0.5 + r() * 0.35, band: true });
  }
  // Hilos sueltos de red fina (círculos pequeños) para dar textura sin parecer una rejilla.
  for (let i = 0; i < 26; i++) {
    const n = norm([r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]);
    out.push({ pts: circle(n, (r() * 2 - 1) * 0.7), w: 0.3, band: false });
  }
  return out;
}

const SPARKS = (() => {
  const r = rng(5);
  const o: number[] = [];
  for (let i = 0; i < 46; i++) o.push(r() * Math.PI * 2, 0.35 + r() * 0.65, 0.93 + r() * 0.07);
  return o;
})();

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
    const maxPts = SEG + 1;
    const sxA = new Float32Array(maxPts);
    const syA = new Float32Array(maxPts);
    const szA = new Float32Array(maxPts);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();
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
      const spin = still ? 0.35 : 0.35 + t * 0.035; // giro lento sobre el eje de visión
      const ry = (still ? 0 : Math.sin(t * 0.11) * 0.05) + mouse.x * 0.28; // yaw (b)
      const rx = (still ? 0 : Math.sin(t * 0.15) * 0.03) + mouse.y * 0.2; // pitch
      const light = still ? 1 : 0.9 + 0.06 * Math.sin(t * 0.31) + 0.04 * Math.sin(t * 0.173 + 1.3);
      const cs = Math.cos(spin), sn = Math.sin(spin);
      const cy_ = Math.cos(ry), sy_ = Math.sin(ry), cx_ = Math.cos(rx), sx_ = Math.sin(rx);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = w * 0.34;
      const cx = w / 2 + mouse.x * R * 0.04;
      const cy = h / 2 + mouse.y * R * 0.03;

      // Halo suave y suelo tenue
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.25);
      halo.addColorStop(0, `rgba(255,255,255,${0.03 * light})`);
      halo.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy + R * 1.06);
      ctx.scale(1, 0.085);
      const floor = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
      floor.addColorStop(0, `rgba(255,255,255,${0.1 * light})`);
      floor.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = floor;
      ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
      ctx.restore();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let fi = 0; fi < fil.length; fi++) {
        const f = fil[fi];
        const P = f.pts;
        const n = P.length / 3;
        for (let k = 0; k < n; k++) {
          const a0 = P[k * 3], b0 = P[k * 3 + 1], c0 = P[k * 3 + 2];
          // giro sobre el eje a
          const b1 = b0 * cs - c0 * sn;
          const c1 = b0 * sn + c0 * cs;
          // yaw (rota a–b) y pitch (rota a–c)
          const a2 = a0 * cy_ - b1 * sy_;
          const b2 = a0 * sy_ + b1 * cy_;
          const a3 = a2 * cx_ - c1 * sx_;
          const c3 = a2 * sx_ + c1 * cx_;
          const persp = 1 / (1 - a3 * 0.12);
          sxA[k] = cx + b2 * R * persp;
          syA[k] = cy + c3 * R * persp;
          szA[k] = a3;
        }
        for (let k0 = 0; k0 < n - 1; k0 += CHUNK) {
          const k1 = Math.min(n - 1, k0 + CHUNK);
          const km = (k0 + k1) >> 1;
          const depth = (szA[km] + 1) / 2; // 0 atrás … 1 delante
          const dx = (sxA[km] - cx) / R, dy = (syA[km] - cy) / R;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const base = f.band ? 0.05 + 0.2 * depth : 0.02 + 0.17 * depth * depth + 0.05 * Math.max(0, 1 - dist * 2.4);
          const near = 1 - dist / 0.3;
          if (near > 0.1) {
            const lime = near * near;
            ctx.strokeStyle = LIME_RGB[Math.min(LIME_LEVELS, Math.round(lime * LIME_LEVELS))];
            ctx.globalAlpha = Math.min(1, base * f.w + lime * 0.4) * light;
          } else {
            ctx.strokeStyle = GREY_RGB;
            ctx.globalAlpha = base * f.w * light;
          }
          ctx.lineWidth = 0.5 + depth * 0.2;
          ctx.beginPath();
          ctx.moveTo(sxA[k0], syA[k0]);
          for (let k = k0 + 1; k <= k1; k++) ctx.lineTo(sxA[k], syA[k]);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // Reborde parcial muy tenue (sin círculo duro): brilla arriba-izquierda y abajo-derecha.
      ctx.globalCompositeOperation = "source-over";
      const conic = (ctx as CanvasRenderingContext2D & { createConicGradient?: (a: number, x: number, y: number) => CanvasGradient }).createConicGradient;
      if (conic) {
        const g = conic.call(ctx, 0, cx, cy);
        const stops: [number, number][] = [[0, 0.03], [0.08, 0.2], [0.125, 0.4 * light], [0.2, 0.1], [0.35, 0.03], [0.5, 0.1], [0.56, 0.5 * light], [0.64, 0.95 * light], [0.72, 0.5 * light], [0.8, 0.1], [0.9, 0.04], [1, 0.03]];
        for (const [o, a] of stops) g.addColorStop(o, `rgba(255,255,255,${a})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgb(245,245,245)";
      for (let i = 0; i < SPARKS.length; i += 3) {
        const ang = SPARKS[i] + (still ? 0 : t * 0.02);
        ctx.globalAlpha = SPARKS[i + 1] * 0.8 * light;
        ctx.fillRect(cx + Math.cos(ang) * R * SPARKS[i + 2] - 0.6, cy + Math.sin(ang) * R * SPARKS[i + 2] - 0.6, 1.2, 1.2);
      }
      ctx.globalAlpha = 1;

      // Destello horizontal lima en el foco (centro de la esfera)
      ctx.globalCompositeOperation = "lighter";
      const lg = ctx.createLinearGradient(cx - R * 1.55, 0, cx + R * 1.55, 0);
      lg.addColorStop(0, "rgba(200,255,69,0)");
      lg.addColorStop(0.3, `rgba(200,255,69,${0.1 * light})`);
      lg.addColorStop(0.5, `rgba(235,255,170,${0.9 * light})`);
      lg.addColorStop(0.7, `rgba(200,255,69,${0.1 * light})`);
      lg.addColorStop(1, "rgba(200,255,69,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(cx - R * 1.55, cy - 0.75, R * 3.1, 1.5);
      ctx.fillRect(cx - R * 0.5, cy - 1.5, R, 3);
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5);
      core.addColorStop(0, `rgba(240,255,190,${0.95 * light})`);
      core.addColorStop(0.2, `rgba(200,255,69,${0.5 * light})`);
      core.addColorStop(0.6, `rgba(200,255,69,${0.1 * light})`);
      core.addColorStop(1, "rgba(200,255,69,0)");
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(2.4, 0.13);
      ctx.fillStyle = core;
      ctx.fillRect(-R * 0.5, -R * 0.5, R, R);
      ctx.restore();
      const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.16);
      bloom.addColorStop(0, `rgba(215,255,110,${0.38 * light})`);
      bloom.addColorStop(1, "rgba(200,255,69,0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(cx - R * 0.16, cy - R * 0.16, R * 0.32, R * 0.32);
      const pt = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.05);
      pt.addColorStop(0, `rgba(255,255,255,${0.9 * light})`);
      pt.addColorStop(0.4, `rgba(200,255,69,${0.35 * light})`);
      pt.addColorStop(1, "rgba(200,255,69,0)");
      ctx.fillStyle = pt;
      ctx.fillRect(cx - R * 0.06, cy - R * 0.06, R * 0.12, R * 0.12);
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
