import Link from "next/link";
import { FrameNav, MobileNav } from "./frame-nav";
import { Stage } from "./stage";

/**
 * Hero at the 1440×900 spec. The sphere is the measured static SVG (no canvas animation).
 * Ink tops are shifted for Inter Tight's cap-height so the glyphs sit on the measured boxes.
 */
export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <Stage
      id="top"
      mobile={
        <div className="lp-m">
          <MobileNav signedIn={signedIn} />
          <h1>
            Know what works.
            <br />
            Make it win.
          </h1>
          <p>
            Discover winning ads, track stores
            <br />
            and test creatives.
          </p>
          <div className="lp-m-row">
            <Link href="/login" className="lp-m-btn lp-m-btn-lime">
              Start for free
            </Link>
            <a href="#intelligence" className="lp-m-btn lp-m-btn-ghost">
              Watch demo
            </a>
          </div>
        </div>
      }
    >
      {/* The sphere is an authored SVG, not a photo. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/landing/hero-art.svg" alt="" className="lp-art" width={1440} height={900} />
      <FrameNav signedIn={signedIn} variant="f1" primary />
      <h1 className="lp-abs lp-hero-title">
        <span>Know what works.</span>
        <span>Make it win.</span>
      </h1>
      <p className="lp-abs lp-hero-sub">
        Discover winning ads, track stores
        <br />
        and test creatives.
      </p>
      <Link href="/login" className="lp-abs lp-btn lp-btn-lime">
        <span>Start for free</span>
        <svg viewBox="0 0 18 12" width="17" height="12" aria-hidden>
          <path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="#000" strokeWidth="1.6" />
        </svg>
      </Link>
      <a href="#intelligence" className="lp-abs lp-btn lp-btn-ghost">
        <span>Watch demo</span>
        <svg viewBox="0 0 12 14" width="13" height="14" aria-hidden>
          <path d="M1 1.2 L11 7 L1 12.8 Z" fill="#fff" />
        </svg>
      </a>
      <a href="#intelligence" className="lp-abs lp-scroll">
        <span className="lp-scroll-ring" aria-hidden>
          <svg viewBox="0 0 12 12" width="12" height="12">
            <path d="M6 1.5v8M2.8 6.6 6 10l3.2-3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </span>
        Scroll to explore
      </a>
    </Stage>
  );
}
