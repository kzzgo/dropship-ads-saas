"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FrameNav } from "./frame-nav";
import { Stage } from "./stage";

type Ad = {
  id: string;
  src: string;
  alt: string;
  format: "Static" | "Video";
  industry: "Apparel" | "Footwear" | "Accessories";
  metrics: [string, string, string];
  tag?: string;
  play?: boolean;
  position?: string;
};

const ADS: Ad[] = [
  {
    id: "coat",
    src: "/landing/ad-coat.webp",
    alt: "Person in a dark coat looking up, black and white",
    format: "Static",
    industry: "Apparel",
    metrics: ["3.9% CTR", "$1.12 CPC", "5.2x ROAS"],
    tag: "Top performer",
    position: "center 42%",
  },
  {
    id: "sneaker",
    src: "/landing/ad-sneaker.webp",
    alt: "White sneakers, product photo",
    format: "Static",
    industry: "Footwear",
    metrics: ["4.9% CTR", "$0.98 CPC", "6.1x ROAS"],
    position: "center 62%",
  },
  {
    id: "arch",
    src: "/landing/ad-arch.webp",
    alt: "Figure standing in an archway, black and white",
    format: "Video",
    industry: "Apparel",
    metrics: ["3.5% CTR", "$1.20 CPC", "4.7x ROAS"],
    play: true,
    position: "center 55%",
  },
  {
    id: "tote",
    src: "/landing/ad-tote.webp",
    alt: "Black tote bag on a light background",
    format: "Static",
    industry: "Accessories",
    metrics: ["4.1% CTR", "$1.05 CPC", "5.6x ROAS"],
    position: "center 48%",
  },
];

const CARD_X = [526, 753, 977, 1203];

export function AdLibraryExplorer({ signedIn }: { signedIn: boolean }) {
  const [format, setFormat] = useState("All formats");
  const [industry, setIndustry] = useState("All industries");
  const [perf, setPerf] = useState("Top performers");
  const [q, setQ] = useState("");

  // The dropdowns are part of the static calque: every option still shows the four cards.
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return ADS;
    return ADS.filter((ad) => `${ad.alt} ${ad.industry} ${ad.format}`.toLowerCase().includes(term));
  }, [q]);

  return (
    <Stage
      id="ad-library"
      mobile={
        <div className="lp-m">
          <h2>
            Find the
            <br />
            creative that
            <br />
            moves the
            <br />
            market.
          </h2>
          <p>
            Browse thousands of winning ads
            <br />— static and video.
          </p>
          <Link href="/login" className="lp-m-lime">
            Explore ad library →
          </Link>
          <div className="lp-m-stack">
            {ADS.map((ad) => (
              <figure key={ad.id}>
                <div className="lp-m-photo">
                  <Image src={ad.src} alt={ad.alt} width={414} height={698} sizes="100vw" />
                  {ad.tag ? <span className="lp-badge">{ad.tag}</span> : null}
                </div>
                <figcaption>{ad.metrics.join("  ")}</figcaption>
              </figure>
            ))}
          </div>
          <p className="lp-note">Illustrative data</p>
        </div>
      }
    >
      <FrameNav signedIn={signedIn} variant="f3" />
      <h2 className="lp-abs lp-ads-title">
        <span>Find the</span>
        <span>creative that</span>
        <span>moves the</span>
        <span>market.</span>
      </h2>
      <p className="lp-abs lp-ads-sub">
        Browse thousands of winning ads
        <br />— static and video.
      </p>
      <Link href="/login" className="lp-abs lp-ads-link">
        Explore ad library
        <svg viewBox="0 0 16 10" width="16" height="10" aria-hidden>
          <path d="M0 5h14M9 1l5 4-5 4" fill="none" stroke="#C8FF45" strokeWidth="1.5" />
        </svg>
      </Link>

      <Filter x={526} w={156} label="Format" value={format} onChange={setFormat} options={["All formats", "Static", "Video"]} />
      <Filter x={700} w={158} label="Industry" value={industry} onChange={setIndustry} options={["All industries", "Apparel", "Footwear", "Accessories"]} />
      <Filter x={878} w={185} label="Performance" value={perf} onChange={setPerf} options={["Top performers", "Scaling", "New"]} />

      <label className="lp-abs lp-search">
        <span className="sr-only">Search ads</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ads..." />
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" />
          <path d="M10.5 10.5 L14 14" stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" />
        </svg>
      </label>

      {list.length === 0 ? (
        <p className="lp-abs lp-empty">No ads match these filters.</p>
      ) : (
        list.map((ad, i) => (
          <figure key={ad.id} className="lp-abs lp-card" style={{ left: CARD_X[i] ?? 526 }}>
            <div className="lp-card-photo">
              <Image src={ad.src} alt={ad.alt} fill sizes="207px" style={{ objectFit: "cover", objectPosition: ad.position }} />
              {ad.tag ? <span className="lp-badge">{ad.tag}</span> : null}
              {ad.play ? (
                <span className="lp-play" role="img" aria-label="Video ad">
                  <svg viewBox="0 0 16 20" width="16" height="20" aria-hidden>
                    <path d="M2 1.5 L15 10 L2 18.5 Z" fill="#fff" />
                  </svg>
                </span>
              ) : null}
            </div>
            <figcaption>
              {ad.metrics.map((part) => (
                <span key={part}>{part}</span>
              ))}
            </figcaption>
          </figure>
        ))
      )}
      <p className="lp-abs lp-note" style={{ left: 526, top: 728 }}>
        Illustrative data
      </p>
    </Stage>
  );
}

function Filter({
  x,
  w,
  label,
  value,
  onChange,
  options,
}: {
  x: number;
  w: number;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="lp-abs lp-filter" style={{ left: x, width: w }}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <span className="lp-chev" aria-hidden />
    </label>
  );
}
