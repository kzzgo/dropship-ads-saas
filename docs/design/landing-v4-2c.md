# §2c — Onda sci-fi + scroll + métricas + flujo ilustrativo

> 05/11/2026 · Addendum CTO. **Sustituye §2b** (ribbons/orb/crosshair/nodo: fuera).  
> Con **logo actual** (no cambiar hasta que k elija conceptos aparte).  
> Tagline «Pilla los ganadores antes que nadie.» · B/N · verde solo CTA `action`.  
> Ruta: `/workspace/design-deliveries/v4c/landing-v4-2c.md` (fuera de repo).

---

## 1) Fondo — ondas con profundidad (hero-local)

Canvas 2D en `#hero` (`absolute; inset:0; z:0`), **no** fixed global. Copy desktop izq. (`z:1`, ~44 %); ondas densas a la der.; bajo texto `alpha *= mask`. Móvil: alpha −30 % detrás del copy.

```
lines=28/16 móvil · pts=72/48 · vanish=(0.78w,0.42h) · perspectiveK=0.55
ampBase=22px (m14) · ampDepth=amp*(0.35+0.65*depth)
freq1/2=1.6/3.3 · speed1/2=0.55/0.92 rad/s · noiseAmp=4.5px
stroke=1.15px (m1) · alphaNear/Far=0.22/0.06 (#F5F5F5)
copyMask=smoothstep x 0→0.48w · cursor r=200 strength=20 lerp=0.08
scrollPhase=scrollY*0.0015 (hero visible) · dprMax=1.75/1.5
pause=visibility+IO · reduced-motion=1 frame · ~3–6KB gzip est. · 60fps objetivo
Canvas2D; WebGL nativo solo si hace falta; sin three.js
```
Hovers botones: intactos.

---

## 2) Scroll (3)

1. **Tipo scrub** hero→producto: progress en ~0.6·vh; tracking H1 −0.04→−0.02, sub op. 1→0.85, Y 0→−12. Texto real DOM. Móvil: solo op. Reduced-motion: final estático, nada oculto.
2. **Sticky ondas:** hero sticky 100svh + scrub 1.2·vh (m 0.7); amp ×1→1.45 (m 1.25), speed ×1→1.35. IO out → pausa. RM: pose media.
3. **Stats + flujo** (opcional motion): IO once, stagger 0/80/160/240 ms opacity+Y. Sin contadores.

---

## 3) Dentro de `#producto` (sin 5ª sección)

Bloque único, tipografía limpia, sin cards:

**A) Flujo ilustrativo** (siempre visible; no es cliente real ni caso acreditado)

- Encabezado mono: **«Flujo ilustrativo»** (o «Ejemplo ilustrativo»).
- Dos estados texto plano, misma jerarquía:

| | Copy |
|-|------|
| **Antes** | Explorar anuncios sin contexto, en pestañas y capturas sueltas. |
| **Después** | Comparar anuncios con los filtros disponibles en un mismo lugar. |

Validar el copy «Después» contra las capacidades disponibles antes de publicarlo; no mencionar plataformas sin confirmar. Solo capacidades soportadas del producto. **Prohibido:** %, ROAS, lift, “ganador”, tiempos (“en minutos”), 40→1, testimonios, nombres de cliente, logos ajenos.

**B) Franja métricas verificadas** (debajo del flujo, misma sección)

Slots internos — **ocultar en prod** si no confirmados; si &lt;2 verificadas, no renderizar franja:

| Slot | Dueño |
|------|--------|
| `[PAÍSES_CONFIRMADOS]` | CTO / datos |
| `[PLATAFORMAS_CONFIRMADAS]` | CTO / producto |
| `[CADENCIA_HORAS_CONFIRMADA]` | CTO / workers |
| `[FORMATOS_CONFIRMADOS]` | CTO / generator |

Sin cifras inventadas.

---

## 4) Precios (parcial)

Starter **49** · Pro **499**. Moneda/periodicidad **no indicadas** → no inventar; CTO confirma antes de publicar. CTA = `action`.

---

## Checklist

- [ ] §2b fuera → ondas §2c hero-local + mask.
- [ ] Logo **actual** hasta decisión de k.
- [ ] `#producto`: flujo ilustrativo antes/después + métricas solo verificadas.
- [ ] Precios bloqueados sin moneda/periodo.
