import { ImageResponse } from "next/og";
import { BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";

export const alt = `${BRAND_NAME} — ${BRAND_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// hex: ImageResponse no resuelve tokens
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          padding: 72,
          backgroundColor: "#000000",
          backgroundImage:
            "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.08), transparent 60%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="wsm-chip" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1A1A1A" />
                <stop offset="100%" stopColor="#0A0A0A" />
              </linearGradient>
            </defs>
            <rect
              x="4"
              y="4"
              width="56"
              height="56"
              rx="12"
              fill="url(#wsm-chip)"
              stroke="#FFFFFF"
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            <g
              fill="none"
              stroke="#F5F5F5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 20v24" strokeWidth="5" />
              <path d="M30 26c6 0 10 4 10 6s-4 6-10 6" strokeWidth="4" />
              <path
                d="M30 20c12 0 18 7 18 12s-6 12-18 12"
                strokeWidth="3.5"
                opacity="0.85"
              />
            </g>
          </svg>
          <div
            style={{
              fontSize: 64,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#F5F5F5",
            }}
          >
            {BRAND_NAME}
          </div>
        </div>
        <div style={{ marginTop: 32, fontSize: 32, color: "#9A9A9A" }}>
          {BRAND_TAGLINE}
        </div>
      </div>
    ),
    size,
  );
}
