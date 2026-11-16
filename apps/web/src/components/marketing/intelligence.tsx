"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FrameNav } from "./frame-nav";
import { Stage } from "./stage";

const CHART =
  "M 508 544 C 512.8 542.8 527.2 537.7 537 537 C 546.8 536.3 557.0 540.8 567 540 C 577.0 539.2 586.8 535.7 597 532 C 607.2 528.3 617.3 520.5 628 518 C 638.7 515.5 653.3 517.3 661 517 C 668.7 516.7 668.7 517.7 674 516 C 679.3 514.3 684.3 511.7 693 507 C 701.7 502.3 715.3 492.2 726 488 C 736.7 483.8 747.3 482.3 757 482 C 766.7 481.7 773.3 487.3 784 486 C 794.7 484.7 811.0 476.8 821 474 C 831.0 471.2 835.2 469.7 844 469 C 852.8 468.3 866.0 470.5 874 470 C 882.0 469.5 885.8 468.8 892 466 C 898.2 463.2 905.2 457.7 911 453 C 916.8 448.3 921.5 442.3 927 438 C 932.5 433.7 938.5 429.3 944 427 C 949.5 424.7 954.8 425.0 960 424 C 965.2 423.0 972.5 421.5 975 421";

const GRIDS: { x: number; y: number; strong?: boolean }[] = [
  { x: 508, y: 422 },
  { x: 567, y: 422 },
  { x: 624, y: 422 },
  { x: 674, y: 422 },
  { x: 728, y: 422 },
  { x: 784, y: 422 },
  { x: 844, y: 353, strong: true },
  { x: 912, y: 353, strong: true },
  { x: 975, y: 353, strong: true },
];

const RANGES = ["Last 7 days", "Last 30 days", "Last 90 days"] as const;
const TOTALS = { "Last 7 days": ["$118,240", "+4.8%"], "Last 30 days": ["$482,930", "+12.4%"], "Last 90 days": ["$1.41M", "+21.7%"] } as const;

const ROWS = [
  { rank: "1", name: "Nova Studio", rev: "$1.2M", delta: "+8.1%", src: "/landing/avatar-1.webp", y: 386 },
  { rank: "2", name: "Zenith Co", rev: "$980K", delta: "+6.3%", src: "/landing/avatar-2.webp", y: 449 },
  { rank: "3", name: "Aurum", rev: "$910K", delta: "+4.7%", src: "/landing/avatar-3.webp", y: 511 },
];

export function IntelligenceDashboard({ signedIn }: { signedIn: boolean }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>("Last 30 days");
  const [total, growth] = TOTALS[range];

  return (
    <Stage
      id="intelligence"
      mobile={
        <div className="lp-m">
          <h2>
            See the
            <br />
            signal.
          </h2>
          <p>
            Track your market with
            <br />
            real-time intelligence.
          </p>
          <Link href="/login" className="lp-m-lime">
            Explore intelligence →
          </Link>
          <div className="lp-m-panel">
            <div className="lp-kicker">Total Revenue</div>
            <div className="lp-m-big">
              {total} <span>↑ {growth}</span>
            </div>
            <div className="lp-m-metrics">
              <div>
                <span>CTR</span>
                <strong>3.8%</strong>
                <em>↑ +0.2%</em>
              </div>
              <div>
                <span>CPC</span>
                <strong>$1.24</strong>
                <em className="lp-m-dim">↓ -3.7%</em>
              </div>
              <div>
                <span>ROAS</span>
                <strong>4.6x</strong>
                <em>↑ +11.9%</em>
              </div>
            </div>
            <p className="lp-note">Illustrative data</p>
          </div>
        </div>
      }
    >
      <svg className="lp-art" viewBox="0 0 1440 900" width="1440" height="900" aria-hidden>
        <g fill="none" stroke="#fff" strokeWidth="1" strokeLinecap="round">
          <path d="M0 201 C40 214 90 236 150 242" strokeOpacity="0.28" />
          <path d="M0 206 C50 220 100 242 160 250" strokeOpacity="0.18" />
          <path d="M0 211 C46 226 110 248 170 256" strokeOpacity="0.12" />
          <path d="M0 216 C55 232 120 252 175 260" strokeOpacity="0.08" />
          <path d="M0 221 C60 238 125 256 180 264" strokeOpacity="0.05" />
          <path d="M661 377 C794 318 911 273 1087 215 C1262 156 1438 113 1438 113" strokeOpacity="0.045" />
        </g>
        <g stroke="#fff" strokeWidth="1">
          {GRIDS.map((g) => (
            <line key={g.x} x1={g.x} x2={g.x} y1={g.y} y2={564} strokeOpacity={g.strong ? 0.06 : 0.02} />
          ))}
        </g>
        <path d={`${CHART} L 975 564 L 508 564 Z`} fill="url(#revFill)" />
        <path d={CHART} fill="none" stroke="#C8FF45" strokeWidth="2" style={{ filter: "drop-shadow(0 0 6px rgba(200,255,69,0.5))" }} />
        <circle cx="975" cy="421" r="8" fill="#C8FF45" opacity="0.45" />
        <circle cx="975" cy="421" r="4.5" fill="#fff" />
        <line x1="507" x2="975" y1="603" y2="603" stroke="#fff" strokeOpacity="0.04" />
        <line x1="644" x2="644" y1="636" y2="730" stroke="#fff" strokeOpacity="0.05" />
        <line x1="841" x2="841" y1="636" y2="730" stroke="#fff" strokeOpacity="0.05" />
        <defs>
          <linearGradient id="revFill" x1="0" y1="421" x2="0" y2="564" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#C8FF45" stopOpacity="0.16" />
            <stop offset="1" stopColor="#C8FF45" stopOpacity="0.02" />
          </linearGradient>
        </defs>
      </svg>

      <FrameNav signedIn={signedIn} variant="f1" />

      <h2 className="lp-abs lp-intel-title">
        <span>See the</span>
        <span>signal.</span>
      </h2>
      <p className="lp-abs lp-intel-sub">
        Track your market with
        <br />
        real-time intelligence.
      </p>
      <Link href="/login" className="lp-abs lp-intel-link">
        Explore intelligence
        <svg viewBox="0 0 16 10" width="15" height="10" aria-hidden>
          <path d="M0 5h14M9 1l5 4-5 4" fill="none" stroke="#C8FF45" strokeWidth="1.5" />
        </svg>
      </Link>

      <label className="lp-abs lp-range">
        <span className="sr-only">Date range</span>
        <select value={range} onChange={(e) => setRange(e.target.value as (typeof RANGES)[number])}>
          {RANGES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <span className="lp-chev" aria-hidden />
      </label>

      <div className="lp-abs lp-kicker" style={{ left: 507, top: 318 }}>
        Total Revenue
      </div>
      <div className="lp-abs lp-revenue" style={{ left: 509, top: 348 }}>
        {total}
      </div>
      <div className="lp-abs lp-lime" style={{ left: 720, top: 360, fontSize: 18 }}>
        ↑ {growth}
      </div>

      <Metric x={507} label="CTR" value="3.8%" delta="↑ +0.2%" lime />
      <Metric x={704} label="CPC" value="$1.24" delta="↓ -3.7%" />
      <Metric x={901} label="ROAS" value="4.6x" delta="↑ +11.9%" lime />

      <div className="lp-abs lp-kicker" style={{ left: 1065, top: 318 }}>
        Top Competitors
      </div>
      {ROWS.map((row) => (
        <div key={row.rank} className="lp-abs lp-crow" style={{ top: row.y - 20 }}>
          <span className="lp-rank">{row.rank}</span>
          <Image src={row.src} alt={`${row.name} portrait`} width={41} height={41} />
          <span className="lp-cname">{row.name}</span>
          <span className="lp-crev">{row.rev}</span>
          <span className="lp-cdelta">↑ {row.delta}</span>
        </div>
      ))}
      <p className="lp-abs lp-note" style={{ left: 507, top: 752 }}>
        Illustrative data
      </p>
    </Stage>
  );
}

function Metric({ x, label, value, delta, lime }: { x: number; label: string; value: string; delta: string; lime?: boolean }) {
  return (
    <>
      <div className="lp-abs lp-mlabel" style={{ left: x, top: 638 }}>
        {label}
      </div>
      <div className="lp-abs lp-mvalue" style={{ left: x, top: 668 }}>
        {value}
      </div>
      <div className="lp-abs" style={{ left: x, top: 708, fontSize: 18, fontWeight: 400, color: lime ? "#C8FF45" : "rgba(255,255,255,0.9)" }}>
        {delta}
      </div>
    </>
  );
}
