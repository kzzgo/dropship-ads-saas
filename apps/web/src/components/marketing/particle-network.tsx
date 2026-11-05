"use client";

import { useEffect, useRef } from "react";

/**
 * Fondo global de la landing: UN canvas fixed (z negativo, pointer-events none) con partículas en red
 * + glows blancos muy tenues, un solo bucle rAF. Parallax de scroll ≤ 40 px. Pausa con document.hidden.
 * El cursor ilumina nodos cercanos. reduced-motion: un frame estático, sin bucle.
 */

type Node = { z: number; x: number; y: number; vx: number; vy: number; r: number; a: number; signal: boolean };

const AREA_PER_NODE = 26_000;
const PARALLAX_MAX = 40;
const MAX_NODES = 64;
const MAX_NODES_MOBILE = 26;
const LINK_DIST = 100;
const CURSOR_RADIUS = 140;
const SIGNAL_RATIO = 0.03;
const WHITE = "245,245,245"; // ink (#F5F5F5)
const SIGNAL = "200,245,74"; // verde metálico (#C8F54A)

function makeNodes(w: number, h: number, mobile: boolean): Node[] {
  const cap = mobile ? MAX_NODES_MOBILE : MAX_NODES;
  const n = Math.min(cap, Math.max(8, Math.round((w * h) / AREA_PER_NODE)));
  const maxSignal = Math.floor(n * SIGNAL_RATIO);
  let signals = 0;
  return Array.from({ length: n }, () => {
    const signal = signals < maxSignal && Math.random() < SIGNAL_RATIO * 1.5;
    if (signal) signals++;
    const speed = 0.06 + Math.random() * 0.12; // px/frame: lento
    const angle = Math.random() * Math.PI * 2;
    return {
      z: Math.random(),
      x: Math.random() * w,
      y: Math.random() * h,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 1 + Math.random(),
      a: 0.15 + Math.random() * 0.2,
      signal,
    };
  });
}

export function ParticleNetwork({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let running = false;
    let lastW = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = makeNodes(w, h, mobile);
    };

    const glow = (cx: number, cy: number, r: number, a: number) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${WHITE},${a})`);
      g.addColorStop(1, `rgba(${WHITE},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    };

    const draw = (t = 0) => {
      ctx.clearRect(0, 0, w, h);
      const sy = reduced ? 0 : window.scrollY;
      // Glows: derivan lentamente y siguen el scroll con poco desplazamiento (≤ 40 px).
      const sh = Math.sin(t / 9000);
      const ch = Math.cos(t / 11000);
      const shift = Math.min(PARALLAX_MAX, sy * 0.02);
      const R = Math.max(w, h) * 0.5;
      glow(w * (0.78 + 0.04 * sh), h * (0.18 + 0.03 * ch) - shift, R * 0.8, 0.07);
      glow(w * (0.14 + 0.04 * ch), h * (0.62 + 0.03 * sh) + shift, R * 0.7, 0.05);
      glow(w * 0.5, h * 1.02 - shift, R * 0.9, 0.045);
      // Líneas entre nodos cercanos (opacidad por distancia, ≤0.15).
      ctx.lineWidth = 0.6;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ay = a.y - Math.min(PARALLAX_MAX, sy * 0.03) * a.z;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const by = b.y - Math.min(PARALLAX_MAX, sy * 0.03) * b.z;
          const dx = a.x - b.x;
          const dy = ay - by;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK_DIST * LINK_DIST) continue;
          // Enlaces muy ocasionales: solo ~1 de cada 4 pares, alpha máx. ≈ 0.07.
          if ((i * 31 + j * 17) % 4 !== 0) continue;
          const alpha = (1 - Math.sqrt(d2) / LINK_DIST) * 0.07;
          ctx.strokeStyle = `rgba(${WHITE},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, ay);
          ctx.lineTo(b.x, by);
          ctx.stroke();
        }
      }
      // Nodos + conexión tenue al cursor.
      for (const n of nodes) {
        const ny = n.y - Math.min(PARALLAX_MAX, sy * 0.03) * n.z;
        let boost = 0;
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = ny - pointer.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < CURSOR_RADIUS) {
            boost = 1 - d / CURSOR_RADIUS;
            ctx.strokeStyle = `rgba(${WHITE},${(boost * 0.07).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(n.x, ny);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
        const rgb = n.signal ? SIGNAL : WHITE;
        const alpha = n.signal ? Math.min(0.22, n.a) + boost * 0.15 : Math.min(0.4, n.a + boost * 0.25);
        ctx.shadowColor = `rgba(${rgb},${(alpha * 0.8).toFixed(3)})`;
        ctx.shadowBlur = 4 + boost * 4;
        ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, ny, n.r + boost * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const step = () => {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -10) n.x = w + 10;
        else if (n.x > w + 10) n.x = -10;
        if (n.y < -10) n.y = h + 10;
        else if (n.y > h + 10) n.y = -10;
      }
    };

    const loop = (t: number) => {
      step();
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || running || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    lastW = w;
    draw();
    if (reduced) {
      // Un frame estático; solo se redibuja al cambiar el tamaño.
      let t: ReturnType<typeof setTimeout> | undefined;
      const onResize = () => {
        clearTimeout(t);
        t = setTimeout(() => {
          resize();
          draw();
        }, 200);
      };
      window.addEventListener("resize", onResize);
      return () => {
        clearTimeout(t);
        window.removeEventListener("resize", onResize);
      };
    }

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // En móvil la barra del navegador cambia la altura al hacer scroll: solo rehacer si cambia el ancho.
        if (mobile && window.innerWidth === lastW) return;
        lastW = window.innerWidth;
        resize();
      }, 200);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (fine && !mobile) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    start();

    return () => {
      stop();
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 size-full ${className ?? ""}`}
    />
  );
}
