"use client";

import { useEffect, useRef } from "react";

// Parámetros de docs/design/landing-v4-minimal.md §2 (Canvas 2D, sin deps).
const AMP = 18;
const FREQ = 1.25;
const SPEED = 0.35; // rad/s
const OPACITY = 0.07;
const RADIUS = 220;
const STRENGTH = 28;
const CURSOR_LERP = 0.08;
const PHASE_PER_PX = 0.0012;

type Particle = { x: number; y: number; vx: number; vy: number; o: number; s: number };

/** Fondo fixed de toda la landing: campo de ondas + partículas. Decorativo. */
export function WaveField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 640px)").matches;
    const LINES = mobile ? 24 : 40;
    const POINTS = mobile ? 64 : 96;
    const PARTICLES = mobile ? 24 : 48;
    const DPR_MAX = mobile ? 1.5 : 1.75;

    let w = 0;
    let h = 0;
    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    let scrollY = window.scrollY;
    let raf = 0;
    let inView = true;
    let resizeTimer = 0;
    const particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_MAX);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        for (let i = 0; i < PARTICLES; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.15,
            vy: (Math.random() - 0.5) * 0.15,
            o: 0.1 + Math.random() * 0.08,
            s: 1 + Math.random() * 0.6,
          });
        }
      }
    };

    const draw = (tSec: number) => {
      const phase = (reduced ? 0 : tSec * SPEED) + scrollY * PHASE_PER_PX;
      mx += (tx - mx) * CURSOR_LERP;
      my += (ty - my) * CURSOR_LERP;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(245,245,245,${OPACITY})`;

      for (let i = 0; i < LINES; i++) {
        const baseY = ((i + 1) / (LINES + 1)) * h;
        ctx.globalAlpha = Math.min(baseY / (h * 0.12), (h - baseY) / (h * 0.12), 1);
        ctx.beginPath();
        for (let j = 0; j < POINTS; j++) {
          const nx = j / (POINTS - 1);
          const x = nx * w;
          let y =
            baseY +
            Math.sin(nx * Math.PI * 2 * FREQ + phase + i * 0.35) * AMP +
            Math.sin(nx * Math.PI * 2 * FREQ * 2.1 + phase * 1.3 + i) * AMP * 0.35;
          const d = Math.hypot(x - mx, baseY - my);
          if (d < RADIUS) {
            const f = 1 - d / RADIUS;
            y += STRENGTH * f * f;
          }
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const p of particles) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = w;
          else if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          else if (p.y > h) p.y = 0;
        }
        ctx.fillStyle = `rgba(245,245,245,${p.o})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
    };

    const loop = (now: number) => {
      draw(now / 1000);
      raf = requestAnimationFrame(loop);
    };
    const running = () => !document.hidden && inView;
    const sync = () => {
      if (reduced) return;
      if (running()) {
        if (!raf) raf = requestAnimationFrame(loop);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduced) draw(0);
      }, 120);
    };
    const onPointer = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    resize();
    tx = mx = w * 0.5;
    ty = my = h * 0.4;
    draw(0); // primer frame (también el único con reduced-motion)

    window.addEventListener("resize", onResize, { passive: true });
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("visibilitychange", sync);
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
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
