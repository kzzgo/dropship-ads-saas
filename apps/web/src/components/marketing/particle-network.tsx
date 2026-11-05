"use client";

import { useEffect, useRef } from "react";

/**
 * Fondo de partículas en red (grafo) con Canvas 2D. Lowkey: nodos 1–2 px con glow blanco
 * tenue, líneas ≤0.07 y ocasionales según distancia, ≤3 % de nodos en verde metálico muy tenue.
 * El cursor ilumina y conecta los nodos cercanos (~140 px), sin repulsión.
 * reduced-motion: un frame estático, sin bucle. Pausa con la pestaña oculta o fuera del viewport.
 */

type Node = { x: number; y: number; vx: number; vy: number; r: number; a: number; signal: boolean };

const AREA_PER_NODE = 26_000;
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
    let w = 0;
    let h = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let running = false;
    let inView = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = makeNodes(w, h, mobile);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // Líneas entre nodos cercanos (opacidad por distancia, ≤0.15).
      ctx.lineWidth = 0.6;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK_DIST * LINK_DIST) continue;
          // Enlaces muy ocasionales: solo ~1 de cada 4 pares, alpha máx. ≈ 0.07.
          if ((i * 31 + j * 17) % 4 !== 0) continue;
          const alpha = (1 - Math.sqrt(d2) / LINK_DIST) * 0.07;
          ctx.strokeStyle = `rgba(${WHITE},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      // Nodos + conexión tenue al cursor.
      for (const n of nodes) {
        let boost = 0;
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < CURSOR_RADIUS) {
            boost = 1 - d / CURSOR_RADIUS;
            ctx.strokeStyle = `rgba(${WHITE},${(boost * 0.07).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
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
        ctx.arc(n.x, n.y, n.r + boost * 0.4, 0, Math.PI * 2);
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

    const loop = () => {
      step();
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || running || document.hidden || !inView) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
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
      resizeTimer = setTimeout(resize, 200);
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= w && pointer.y <= h;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (!mobile) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    start();

    return () => {
      stop();
      io.disconnect();
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className ?? ""}`}
    />
  );
}
