import localFont from "next/font/local";
import "./landing.css";
import { SiteFooter } from "@/components/marketing/site-footer";
import { LandingMotion } from "@/components/marketing/motion";
import { SmoothScroll } from "@/components/marketing/smooth-scroll";

/** Inter Tight — closest free match to the Helvetica Neue / Neue Montreal headlines. */
const landingFont = localFont({
  src: [
    { path: "../../fonts/InterTight-300.woff2", weight: "300", style: "normal" },
    { path: "../../fonts/InterTight-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/InterTight-500.woff2", weight: "500", style: "normal" },
    { path: "../../fonts/InterTight-600.woff2", weight: "600", style: "normal" },
  ],
  display: "swap",
  preload: true,
});

/**
 * Layout de marketing: paleta del brief (solo aquí; la app conserva la suya), grid de 12 columnas
 * (`--ws-frame`), idioma `en`. Geist (ya cargado en el root) a pesos ligeros y tracking cerrado.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      lang="en"
      className={`${landingFont.className} ws-landing relative min-h-screen overflow-x-clip bg-[#000000] text-[#FFFFFF] [--ws-frame:min(1360px,calc(100%-2*clamp(1.25rem,4vw,4rem)))]`}
    >
      <SmoothScroll />
      <LandingMotion>{children}</LandingMotion>
      <SiteFooter />
    </div>
  );
}
