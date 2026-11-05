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
    const cur = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      mobile = w < 768;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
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
      const ampMul = 1 + sp * (mobile ? 0.25 : 0.45);
      const spdMul = 1 + sp * 0.35;
      p1 += dt * 0.55 * spdMul;
      p2 += dt * 0.92 * spdMul;
      const phaseScroll = reduced ? 0 : window.scrollY * 0.0015;
      cur.x += (cur.tx - cur.x) * 0.08;
      cur.y += (cur.ty - cur.y) * 0.08;

      const lines = mobile ? 16 : 28;
      const pts = mobile ? 48 : 72;
      const vx = 0.78 * w;
      const vy = 0.42 * h;
      const ampBase = (mobile ? 14 : 22) * ampMul;
      const noiseAmp = 4.5;
      const R = 200;

      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = mobile ? 1 : 1.15;
      for (let i = 0; i < lines; i++) {
        const depth = i / (lines - 1); // 0 lejos · 1 cerca
        const s = 0.1 + 0.9 * Math.pow(depth, 1.55); // perspectiveK 0.55
        const yBase = vy + (h * 1.02 - vy) * s;
        const amp = ampBase * (0.35 + 0.65 * depth);
        ctx.strokeStyle = `rgba(245,245,245,${(0.06 + 0.16 * depth).toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k <= pts; k++) {
          const u = k / pts;
          const x = vx + ((u * 1.3 - 0.15) * w - vx) * s;
          const wave =
            0.6 * Math.sin(u * 1.6 * 6.2832 + p1 + i * 0.35 + phaseScroll) +
            0.4 * Math.sin(u * 3.3 * 6.2832 - p2 + i * 0.2); // interferencia
          const noise =
            noiseAmp * depth * Math.sin(u * 17 + p1 * 1.7 + i * 1.9) * Math.sin(u * 7.3 - p2 * 0.8 + i);
          let y = yBase - amp * wave - noise;
          const dx = x - cur.x;
          const dy = y - cur.y;
          const d = Math.hypot(dx, dy);
          if (d < R) y -= 20 * (1 - d / R) * (1 - d / R);
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Máscara bajo el copy: alpha *= smoothstep(0→0.48w). Móvil: −30 % detrás del copy.
      const floor = mobile ? 0.7 : 0.06;
      const g = ctx.createLinearGradient(0, 0, 0.48 * w, 0);
      for (let t = 0; t <= 4; t++) {
        const m = floor + (1 - floor) * smooth(0, 1, t / 4);
        g.addColorStop(t / 4, `rgba(0,0,0,${m.toFixed(3)})`);
      }
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 0.48 * w, h);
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
