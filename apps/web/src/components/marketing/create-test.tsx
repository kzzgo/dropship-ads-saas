import Image from "next/image";
import Link from "next/link";
import { FrameNav } from "./frame-nav";
import { Stage } from "./stage";

const THUMBS = [
  { src: "/landing/variant-up.webp", alt: "Variation of the winning coat, tighter crop", y: 304 },
  { src: "/landing/variant-profile.webp", alt: "Variation, profile", y: 445 },
  { src: "/landing/variant-back.webp", alt: "Variation, from behind", y: 585 },
];

const METRICS = [
  { label: "CTR", value: "4.8%", delta: "↑ +12.4%", deltaColor: "#C8FF45", y: 316 },
  { label: "ROAS", value: "6.1x", delta: "↑ +14.7%", deltaColor: "#fff", y: 458 },
  { label: "Spend", value: "$12.4k", delta: "", deltaColor: "#fff", y: 599 },
];

export function CreateTestStudio({ signedIn }: { signedIn: boolean }) {
  return (
    <Stage
      id="create-test"
      mobile={
        <div className="lp-m">
          <h2>
            Turn a signal
            <br />
            into a winner.
          </h2>
          <p>
            Generate variations, <em>test concepts</em>
            <br />
            and find what performs best.
          </p>
          <Link href="/login" className="lp-m-lime">
            Start testing →
          </Link>
          <div className="lp-m-photo lp-m-winner">
            <Image
              src="/landing/winner-coat.webp"
              alt="Winning creative, person in a dark coat looking up"
              width={682}
              height={842}
              sizes="100vw"
            />
            <span className="lp-winner-badge">
              <i aria-hidden />
              Winner
            </span>
          </div>
          <div className="lp-m-metrics">
            <div>
              <span>CTR</span>
              <strong>4.8%</strong>
              <em>↑ +12.4%</em>
            </div>
            <div>
              <span>ROAS</span>
              <strong>6.1x</strong>
              <em className="lp-m-dim">↑ +14.7%</em>
            </div>
            <div>
              <span>Spend</span>
              <strong>$12.4k</strong>
            </div>
          </div>
          <p className="lp-note">Illustrative data</p>
        </div>
      }
    >
      <svg className="lp-art" viewBox="0 0 1440 900" width="1440" height="900" aria-hidden>
        <g fill="none" strokeLinecap="round">
          <path d="M585 219 C741 170 936 189 1061 279" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
          <path d="M1086 277 C1150 230 1200 110 1277 22" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          <path d="M1104 277 C1230 250 1380 140 1440 66" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          <path d="M675 355 C741 355 741 458 803 458" stroke="rgba(255,255,255,0.27)" strokeWidth="1.5" />
          <path d="M675 355 C741 355 741 482 803 482" stroke="rgba(255,255,255,0.27)" strokeWidth="1.5" />
          <path d="M675 493 L805 493" stroke="url(#v2line)" strokeWidth="1.5" />
          <path d="M675 634 C741 634 741 501 803 501" stroke="rgba(255,255,255,0.27)" strokeWidth="1.5" />
          <path d="M675 634 C741 634 741 527 803 527" stroke="rgba(255,255,255,0.27)" strokeWidth="1.5" />
          <path d="M1146 493 L1193 493" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
          <path d="M1146 350 L1195 380" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
          <line x1="598" y1="761" x2="1288" y2="761" stroke="url(#time)" strokeWidth="2" />
          {[598, 842, 1072].map((x) => (
            <circle key={x} cx={x} cy="761" r="7" fill="#000" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
          ))}
          <circle cx="1288" cy="761" r="16" fill="#C8FF45" opacity="0.35" />
          <circle cx="1288" cy="761" r="8" fill="#C8FF45" />
        </g>
        <defs>
          <linearGradient id="v2line" x1="675" x2="805" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="0.10" />
            <stop offset="1" stopColor="#fff" stopOpacity="0.20" />
          </linearGradient>
          <linearGradient id="time" x1="598" x2="1288" y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="0.11" />
            <stop offset="0.74" stopColor="#fff" stopOpacity="0.11" />
            <stop offset="1" stopColor="#C8FF45" stopOpacity="0.65" />
          </linearGradient>
        </defs>
      </svg>

      <FrameNav signedIn={signedIn} variant="f3" />

      <h2 className="lp-abs lp-ct-title">
        <span>Turn a signal</span>
        <span>into a winner.</span>
      </h2>
      <p className="lp-abs lp-ct-sub">
        Generate variations, <em>test concepts</em>
        <br />
        and find what performs best.
      </p>
      <Link href="/login" className="lp-abs lp-ct-link">
        Start testing
        <svg viewBox="0 0 18 12" width="18" height="12" aria-hidden>
          <path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="#C8FF45" strokeWidth="1.5" />
        </svg>
      </Link>

      {THUMBS.map((t) => (
        <div key={t.src} className="lp-abs lp-thumb" style={{ top: t.y }}>
          <Image src={t.src} alt={t.alt} fill sizes="84px" style={{ objectFit: "cover" }} />
        </div>
      ))}

      <figure className="lp-abs lp-winner">
        <Image
          src="/landing/winner-coat.webp"
          alt="Winning creative, person in a dark coat looking up"
          fill
          sizes="341px"
          style={{ objectFit: "cover", objectPosition: "center 30%" }}
        />
        <span className="lp-winner-badge">
          <i aria-hidden />
          Winner
        </span>
      </figure>

      {METRICS.map((m) => (
        <div key={m.label} className="lp-abs lp-ctm" style={{ top: m.y }}>
          <span>{m.label}</span>
          <strong>{m.value}</strong>
          {m.delta ? <em style={{ color: m.deltaColor }}>{m.delta}</em> : null}
        </div>
      ))}
      <p className="lp-abs lp-note" style={{ left: 55, top: 820 }}>
        Illustrative data
      </p>
    </Stage>
  );
}
