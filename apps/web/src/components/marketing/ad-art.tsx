import { useId } from "react";

/**
 * Producto ilustrado en SVG (monocromo) para el mockup de la landing: sin fotos de stock ni de terceros.
 * Es arte de demostración, no creatividades reales de ningún anunciante.
 */
export type ArtKind = "sneaker" | "tote" | "hoodie" | "bottle" | "watch" | "cap" | "bag" | "mug";

const BG: Record<ArtKind, [string, string]> = {
  sneaker: ["#4a4640", "#191817"],
  tote: ["#3a3a3a", "#141414"],
  hoodie: ["#2b2b2b", "#0c0c0c"],
  bottle: ["#34393a", "#101213"],
  watch: ["#403b34", "#141210"],
  cap: ["#2f3236", "#0e0f11"],
  bag: ["#3b3733", "#12100f"],
  mug: ["#363636", "#111111"],
};

function Shape({ kind, id }: { kind: ArtKind; id: string }) {
  const body = `url(#${id}b)`;
  switch (kind) {
    case "sneaker":
      return (
        <>
          <path d="M52 262c0-18 6-30 20-38l34-18c14-8 22-20 24-36l38 12c8 22 24 34 50 40 26 6 36 16 36 34v10c0 6-4 10-10 10H62c-6 0-10-6-10-14z" fill={body} />
          <path d="M60 282h188c6 0 10-4 10-10v-6H52v8c0 5 3 8 8 8z" fill="#e9e6e0" opacity=".9" />
          <path d="M130 188l20 14m-8-26l20 14m-6-26l18 12" stroke="#0e0e0e" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" />
          <path d="M72 250c30 4 70 0 110-22" stroke="#0e0e0e" strokeOpacity=".25" strokeWidth="3" fill="none" />
        </>
      );
    case "tote":
      return (
        <>
          <path d="M104 150c0-60 92-60 92 0" stroke="#d8d8d8" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M70 150h160l12 190H58z" fill={body} />
          <path d="M70 150h160l4 38H66z" fill="#000" opacity=".12" />
        </>
      );
    case "hoodie":
      return (
        <>
          <path d="M92 120c-30 10-50 40-56 100l18 8 12-54v138h168V174l12 54 18-8c-6-60-26-90-56-100l-24-8c-4 20-16 30-36 30s-32-10-36-30z" fill={body} />
          <path d="M120 112c4 24 16 34 30 34s26-10 30-34" stroke="#000" strokeOpacity=".5" strokeWidth="5" fill="none" />
          <path d="M128 150v38m44-38v38" stroke="#d8d8d8" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
          <path d="M112 262h76v34h-76z" fill="#000" opacity=".18" />
        </>
      );
    case "bottle":
      return (
        <>
          <rect x="126" y="96" width="48" height="26" rx="3" fill="#cfd3d4" />
          <path d="M132 122h36c10 24 22 36 22 64v142c0 8-6 14-14 14h-52c-8 0-14-6-14-14V186c0-28 12-40 22-64z" fill={body} />
          <rect x="120" y="214" width="60" height="50" fill="#f1f1f1" opacity=".85" />
        </>
      );
    case "watch":
      return (
        <>
          <path d="M122 70h56l8 70h-72zM114 262h72l-8 70h-56z" fill="#1d1b19" />
          <circle cx="150" cy="200" r="64" fill={body} stroke="#cfc8bb" strokeWidth="6" />
          <circle cx="150" cy="200" r="52" fill="#0f0f0f" />
          <path d="M150 200V160m0 40l26 12" stroke="#e8e4da" strokeWidth="3" strokeLinecap="round" />
          <circle cx="150" cy="200" r="3.5" fill="#C8FF45" />
        </>
      );
    case "cap":
      return (
        <>
          <path d="M70 230c0-60 36-96 82-96s78 36 78 96z" fill={body} />
          <path d="M64 232c40 12 112 12 190 0 8 18-8 30-40 32-46 2-120-4-150-32z" fill="#111" opacity=".85" />
          <path d="M152 134v96" stroke="#000" strokeOpacity=".3" strokeWidth="2" />
        </>
      );
    case "bag":
      return (
        <>
          <path d="M112 160c0-46 76-46 76 0" stroke="#d6d1c8" strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="70" y="150" width="160" height="150" rx="6" fill={body} />
          <path d="M70 196h160" stroke="#000" strokeOpacity=".3" strokeWidth="3" />
          <rect x="138" y="190" width="24" height="16" fill="#d6d1c8" />
        </>
      );
    case "mug":
      return (
        <>
          <path d="M96 150h104v132c0 12-8 20-20 20h-64c-12 0-20-8-20-20z" fill={body} />
          <path d="M200 176c34 0 34 70 0 70" stroke="#d8d8d8" strokeWidth="10" fill="none" />
          <ellipse cx="148" cy="150" rx="52" ry="8" fill="#000" opacity=".35" />
        </>
      );
  }
}

export function AdArt({ kind, className, tone = 0 }: { kind: ArtKind; className?: string; tone?: number }) {
  const id = useId().replace(/:/g, "");
  const [a, b] = BG[kind];
  return (
    <svg viewBox="0 0 300 400" className={className} role="img" aria-label={`Sample ${kind} product visual`} preserveAspectRatio="xMidYMid slice" style={tone ? { filter: `hue-rotate(${tone}deg) saturate(1.1)` } : undefined}>
      <defs>
        <radialGradient id={`${id}g`} cx="50%" cy="34%" r="75%">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2f2f0" />
          <stop offset="55%" stopColor="#bdbdba" />
          <stop offset="100%" stopColor="#6c6c6a" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#${id}g)`} />
      <ellipse cx="150" cy="330" rx="96" ry="12" fill="#000" opacity=".45" />
      <Shape kind={kind} id={id} />
    </svg>
  );
}
