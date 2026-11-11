"use client";

import { useEffect, useRef } from "react";

/**
 * Ribbons finas y lentas (Canvas2D, hero-local), a la manera de desmodus.co:
 * 5 cintas blancas de opacidad baja que se cruzan y convergen hacia la derecha.
 * Sin orbe, sin rejilla, sin nodos, sin shadowBlur (el glow son trazos anchos y tenues).
 * Una máscara (destination-out) apaga la zona del copy para mantener la legibilidad.
 * reduced-motion: un frame estático. Pausa fuera del viewport / pestaña oculta. DPR ≤ 2, ≤ 60 fps.
 */

type Ribbon = {
  y0: number; // altura de origen (fracción de h) en el borde izquierdo
  x0: number; // inicio (fracción de w)
  amp: number; // ondulación del eje (fracción de h)
  freq: number;
  twist: number; // nº de torsiones a lo largo de la cinta
  width: number; // semiancho máx. (px relativo a h)
  speed: number;
  phase: number;
  alpha: number;
};

const RIBBONS: Ribbon[] = [
  { y0: 0.18, x0: 0.3, amp: 0.05, freq: 1.3, twist: 1.5, width: 0.05, speed: 0.05, phase: 0.2, alpha: 1 },
  { y0: 0.82, x0: 0.15, amp: 0.045, freq: 1.1, twist: 1.25, width: 0.055, speed: 0.04, phase: 1.7, alpha: 1 },
  { y0: 0.02, x0: 0.5, amp: 0.04, freq: 1.6, twist: 1.75, width: 0.04, speed: 0.06, phase: 3.1, alpha: 0.8 },
  { y0: 0.96, x0: 0.45, amp: 0.035, freq: 1.4, twist: 1.5, width: 0.04, speed: 0.045, phase: 4.4, alpha: 0.8 },
  { y0: 0.5, x0: 0.58, amp: 0.02, freq: 1.0, twist: 1.0, width: 0.02, speed: 0.035, phase: 5.2, alpha: 0.6 },
];

const FOCUS = { x: 0.8, y: 0.5 }; // punto de convergencia (sin orbe: solo un destino geométrico)
const STEP = 14; // px entre muestras
const FRAME_MS = 1000 / 60;

const ease = (u: number) => u * u * (3 - 2 * u);

export function HeroWaves({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let time = 4; // pose inicial agradable para el frame estático
    let running = false;
    let inView = true;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** Puntos superior/inferior de una cinta. */
    const edges = (rb: Ribbon, t: number) => {
      const x0 = rb.x0 * w;
      const x1 = FOCUS.x * w;
      const y0 = rb.y0 * h;
      const y1 = FOCUS.y * h;
      const n = Math.max(2, Math.ceil((x1 - x0) / STEP));
      const top: number[] = [];
      const bot: number[] = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = x0 + (x1 - x0) * u;
        const taper = Math.pow(1 - u, 0.55) * Math.pow(Math.min(1, u * 6), 0.8); // fino en ambos extremos
        const cy =
          y0 + (y1 - y0) * ease(u) + Math.sin(u * Math.PI * rb.freq + rb.phase + t * rb.speed * 6) * rb.amp * h * (1 - u * 0.6);
        const half = Math.sin(u * Math.PI * rb.twist + rb.phase + t * rb.speed * 4) * rb.width * h * taper;
        top.push(x, cy - half);
        bot.push(x, cy + half);
      }
      return { top, bot };
    };

    const path = (pts: number[]) => {
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const rb of RIBBONS) {
        const { top, bot } = edges(rb, time);
        const a = rb.alpha;
        // Relleno de cinta: gradiente horizontal muy tenue.
        const x0 = rb.x0 * w;
        const g = ctx.createLinearGradient(x0, 0, FOCUS.x * w, 0);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.7, `rgba(255,255,255,${(0.05 * a).toFixed(3)})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        path(top);
        for (let i = bot.length - 2; i >= 0; i -= 2) ctx.lineTo(bot[i], bot[i + 1]);
        ctx.closePath();
        ctx.fill();
        // Glow: trazo ancho y casi transparente; luego el filo fino.
        for (const [pts, mul] of [[top, 1], [bot, 0.7]] as const) {
          ctx.beginPath();
          path(pts);
          ctx.lineWidth = 6;
          ctx.strokeStyle = `rgba(255,255,255,${(0.025 * a * mul).toFixed(3)})`;
          ctx.stroke();
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = `rgba(255,255,255,${(0.32 * a * mul).toFixed(3)})`;
          ctx.stroke();
        }
      }
      // Máscara bajo el copy (izquierda): apaga las cintas para legibilidad.
      const mobile = w < 768;
      const m = ctx.createLinearGradient(0, 0, w * (mobile ? 1 : 0.62), 0);
      m.addColorStop(0, "rgba(0,0,0,0.92)");
      m.addColorStop(mobile ? 1 : 0.55, mobile ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.7)");
      m.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = m;
      ctx.fillRect(0, 0, w, h);
      // Fundido en los bordes superior/inferior.
      const v = ctx.createLinearGradient(0, 0, 0, h);
      v.addColorStop(0, "rgba(0,0,0,0.5)");
      v.addColorStop(0.12, "rgba(0,0,0,0)");
      v.addColorStop(0.88, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,0.6)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 1) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      time += dt;
      draw();
    };
    const start = () => {
      if (reduced || running || document.hidden || !inView) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    draw();

    let timer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        resize();
        draw();
      }, 150);
    };
    window.addEventListener("resize", onResize);

    if (reduced) {
      return () => {
        clearTimeout(timer);
        window.removeEventListener("resize", onResize);
      };
    }

    const onVisibility = () => (document.hidden ? stop() : start());
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
