import Link from "next/link";

type Variant = "f1" | "f3";

const LINKS = [
  { href: "#create-test", label: "Product" },
  { href: "#ad-library", label: "Ad Library" },
  { href: "#intelligence", label: "Intelligence" },
  { href: "#pricing", label: "Pricing" },
] as const;

/** F1/F2 nav boxes, then F3/F4 (each frame keeps its own measured positions). */
const GEO = {
  f1: {
    logo: { left: 42, top: 42 },
    links: [
      { left: 524, top: 43 },
      { left: 623, top: 43 },
      { left: 738, top: 43 },
      { left: 857, top: 43 },
    ],
    linkColor: "rgba(255,255,255,0.9)",
    linkSize: 16,
    pill: { left: 1275, top: 30, width: 134, height: 40 },
    pillBorder: "rgba(255,255,255,0.10)",
  },
  f3: {
    logo: { left: 43, top: 43 },
    links: [
      { left: 523, top: 45 },
      { left: 622, top: 47 },
      { left: 739, top: 47 },
      { left: 858, top: 45 },
    ],
    linkColor: "rgba(255,255,255,0.92)",
    linkSize: 17,
    pill: { left: 1275, top: 31, width: 135, height: 43 },
    pillBorder: "rgba(255,255,255,0.12)",
  },
} as const;

export function FrameNav({
  signedIn,
  variant,
  primary = false,
}: {
  signedIn: boolean;
  variant: Variant;
  /** Only the first frame is a real header. The others repeat the pixels but stay inert. */
  primary?: boolean;
}) {
  const g = GEO[variant];
  const href = signedIn ? "/ads" : "/login";
  const label = signedIn ? "Open app" : "Get started";
  const links = LINKS.map((l, i) => (
    <a
      key={l.href}
      href={l.href}
      className="lp-navlink"
      style={{ left: g.links[i].left, top: g.links[i].top, color: g.linkColor, fontSize: g.linkSize }}
    >
      {l.label}
    </a>
  ));
  return (
    <header className="lp-nav" {...(primary ? {} : { inert: true, "aria-hidden": true as const })}>
      <a href="#top" className="lp-word" style={{ left: g.logo.left, top: g.logo.top }}>
        CATCHR
      </a>
      {primary ? <nav aria-label="Main">{links}</nav> : <div>{links}</div>}
      <Link
        href={href}
        className="lp-pill"
        style={{
          left: g.pill.left,
          top: g.pill.top,
          width: g.pill.width,
          height: g.pill.height,
          borderColor: g.pillBorder,
        }}
      >
        <span>{label}</span>
        <svg viewBox="0 0 14 10" width="12" height="10" aria-hidden>
          <path d="M0 5h12M8 1l4 4-4 4" fill="none" stroke="#C8FF45" strokeWidth="1.4" />
        </svg>
      </Link>
    </header>
  );
}

/** The one interactive header on small screens. Hidden at desktop widths. */
export function MobileNav({ signedIn }: { signedIn: boolean }) {
  const href = signedIn ? "/ads" : "/login";
  const label = signedIn ? "Open app" : "Get started";
  return (
    <header className="lp-m-nav">
      <a href="#top" className="lp-m-word">
        CATCHR
      </a>
      <nav aria-label="Main">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <Link href={href} className="lp-m-pill">
        {label}
        <svg viewBox="0 0 14 10" width="12" height="10" aria-hidden>
          <path d="M0 5h12M8 1l4 4-4 4" fill="none" stroke="#C8FF45" strokeWidth="1.4" />
        </svg>
      </Link>
    </header>
  );
}
