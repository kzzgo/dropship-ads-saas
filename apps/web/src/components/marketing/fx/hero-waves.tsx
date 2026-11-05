"use client";

import { useEffect, useRef } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/**
 * Ondas con profundidad (Canvas2D, hero-local) — spec §2c.
 * Pausa fuera del viewport / pestaña oculta; reduced-motion = 1 frame (pose media).
 * El progreso de scroll sale del ancestro `[data-hero-wrap]` (hero sticky).
 */
export function HeroWaves({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const wrap = canvas.closest<HTMLElement>("[data-hero-wrap]") ?? canvas.parentElement!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let mobile = false;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = true;
    let p1 = 0;
    let p2 = 0;
    let time = 0;
    const cur = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      mobile = w < 768;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const scrollProgress = () => {
      const total = Math.max(1, wrap.offsetHeight - window.innerHeight);
      return clamp(-wrap.getBoundingClientRect().top / total);
    };

    const draw = (dt: number) => {
      const sp = reduced ? 0.5 : scrollProgress();
      const ampMul = 1 + sp * (mobile ? 0.35 : 0.6);
      const spdMul = 1 + sp * 0.5;
      time += dt;
      p1 += dt * 0.6 * spdMul;
      p2 += dt * 1.0 * spdMul;
      const phaseScroll = reduced ? 0 : window.scrollY * 0.002;
      cur.x += (cur.tx - cur.x) * 0.09;
      cur.y += (cur.ty - cur.y) * 0.09;

      const lines = mobile ? 20 : 34;
      const pts = mobile ? 56 : 96;
      const vx = 0.62 * w;
      const vy = 0.3 * h;
      const ampBase = (mobile ? 26 : 46) * ampMul;
      const R = 240;
      const TAU = 6.2832;
      const nodeEvery = mobile ? 8 : 6;
      // Barrido de brillo (shimmer) que recorre las ondas de izquierda a derecha.
      const sweep = reduced ? 0.55 : (time * 0.22) % 1.4 - 0.2;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      // Resplandor atmosférico (bloom de fondo)
      const bg = ctx.createRadialGradient(vx, h * 0.7, 0, vx, h * 0.7, w * 0.7);
      bg.addColorStop(0, "rgba(120,160,255,0.16)");
      bg.addColorStop(0.5, "rgba(90,130,255,0.06)");
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Rejilla en perspectiva: radiales hacia el punto de fuga
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1;
      const rays = mobile ? 14 : 26;
      for (let r = 0; r <= rays; r++) {
        const u = r / rays;
        const x1 = (u * 1.7 - 0.35) * w;
        const grd = ctx.createLinearGradient(0, vy, 0, h);
        grd.addColorStop(0, "rgba(160,190,255,0)");
        grd.addColorStop(1, "rgba(170,200,255,0.2)");
        ctx.strokeStyle = grd;
        ctx.beginPath();
        ctx.moveTo(vx + (x1 - vx) * 0.1, vy + (h * 1.02 - vy) * 0.1);
        ctx.lineTo(x1, h * 1.02);
        ctx.stroke();
      }

      const nodes: number[] = [];
      for (let i = 0; i < lines; i++) {
        const depth = i / (lines - 1); // 0 lejos · 1 cerca
        const s = 0.1 + 0.9 * Math.pow(depth, 1.55);
        const yBase = vy + (h * 1.02 - vy) * s;
        const amp = ampBase * (0.3 + 0.7 * depth);
        const a = 0.28 + 0.55 * depth;
        const xs: number[] = [];
        const ys: number[] = [];
        for (let k = 0; k <= pts; k++) {
          const u = k / pts;
          const x = vx + ((u * 1.5 - 0.25) * w - vx) * s;
          const wave =
            0.6 * Math.sin(u * 1.7 * TAU + p1 + i * 0.33 + phaseScroll) +
            0.4 * Math.sin(u * 3.4 * TAU - p2 + i * 0.2);
          const noise = 6 * depth * Math.sin(u * 17 + p1 * 1.7 + i * 1.9) * Math.sin(u * 7.3 - p2 * 0.8 + i);
          let y = yBase - amp * wave - noise;
          const d = Math.hypot(x - cur.x, y - cur.y);
          if (d < R) y -= 38 * (1 - d / R) * (1 - d / R);
          xs.push(x);
          ys.push(y);
        }
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(xs[0], ys[0]);
          for (let k = 1; k <= pts; k++) ctx.lineTo(xs[k], ys[k]);
        };
        // Halo (bloom) + núcleo brillante
        ctx.lineWidth = (mobile ? 5 : 7) * (0.5 + depth);
        ctx.strokeStyle = `rgba(110,150,255,${(0.05 + 0.07 * depth).toFixed(3)})`;
        trace();
        ctx.stroke();
        ctx.lineWidth = mobile ? 1.2 : 1.5 + depth * 0.6;
        ctx.strokeStyle = `rgba(225,238,255,${a.toFixed(3)})`;
        trace();
        ctx.stroke();

        // Shimmer: tramo brillante que recorre la onda
        const c = sweep + Math.sin(i * 0.9) * 0.06;
        const k0 = Math.max(0, Math.floor((c - 0.12) * pts));
        const k1 = Math.min(pts, Math.ceil((c + 0.12) * pts));
        if (k1 - k0 > 1) {
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = `rgba(255,255,255,${(0.5 + 0.4 * depth).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(xs[k0], ys[k0]);
          for (let k = k0 + 1; k <= k1; k++) ctx.lineTo(xs[k], ys[k]);
          ctx.stroke();
        }
        // Nodos
        if (i % 2 === 0 || depth > 0.6) {
          for (let k = (i % 3); k <= pts; k += nodeEvery) nodes.push(xs[k], ys[k], depth, k / pts);
        }
      }

      // Partículas brillantes en los nodos (pulso + glow)
      for (let n = 0; n < nodes.length; n += 4) {
        const x = nodes[n];
        const y = nodes[n + 1];
        const depth = nodes[n + 2];
        const u = nodes[n + 3];
        const tw = 0.55 + 0.45 * Math.sin(time * 2.2 + n * 0.37);
        const near = Math.max(0, 1 - Math.abs(u - sweep) / 0.1);
        const r = (0.9 + 1.9 * depth) * (0.8 + 0.5 * tw + near);
        const al = (0.45 + 0.55 * depth) * (0.5 + 0.5 * tw) + near * 0.5;
        const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
        gl.addColorStop(0, `rgba(235,244,255,${Math.min(1, al).toFixed(3)})`);
        gl.addColorStop(0.25, `rgba(150,190,255,${(al * 0.35).toFixed(3)})`);
        gl.addColorStop(1, "rgba(120,160,255,0)");
        ctx.fillStyle = gl;
        ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
      }

      // Scanlines horizontales sutiles que descienden
      ctx.globalCompositeOperation = "source-over";
      const sy = reduced ? h * 0.5 : ((time * 90) % (h + 160)) - 80;
      const sg = ctx.createLinearGradient(0, sy - 80, 0, sy + 80);
      sg.addColorStop(0, "rgba(180,210,255,0)");
      sg.addColorStop(0.5, "rgba(200,225,255,0.09)");
      sg.addColorStop(1, "rgba(180,210,255,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, sy - 80, w, 160);
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

      // Máscara bajo el copy: más presente que antes, pero legible.
      const floor = mobile ? 0.5 : 0.22;
      const mw = (mobile ? 0.9 : 0.6) * w;
      const g = ctx.createLinearGradient(0, 0, mw, 0);
      for (let t = 0; t <= 4; t++) {
        const m = floor + (1 - floor) * smooth(0, 1, t / 4);
        g.addColorStop(t / 4, `rgba(0,0,0,${m.toFixed(3)})`);
      }
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, mw, h);
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (reduced || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    if (reduced) {
      p1 = 1.3;
      p2 = 2.1;
      time = 3;
      draw(0);
    }
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      cur.tx = e.clientX - r.left;
      cur.ty = e.clientY - r.top;
      if (cur.x < -999) {
        cur.x = cur.tx;
        cur.y = cur.ty;
      }
    };
    const onLeave = () => {
      cur.tx = cur.ty = -9999;
    };
    if (!reduced) {
      wrap.addEventListener("pointermove", onMove, { passive: true });
      wrap.addEventListener("pointerleave", onLeave);
    }
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
