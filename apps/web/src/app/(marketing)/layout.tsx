import "./landing.css";
import { SiteFooter } from "@/components/marketing/site-footer";
import { LandingMotion } from "@/components/marketing/motion";

/**
 * Layout de marketing: paleta del brief (solo aquí; la app conserva la suya), grid de 12 columnas
 * (`--ws-frame`), idioma `en`. Geist (ya cargado en el root) a pesos ligeros y tracking cerrado.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      lang="en"
      className="ws-landing relative min-h-screen overflow-x-clip bg-[#080808] text-[#F5F5F5] [--ws-frame:min(1360px,calc(100%-2*clamp(1.25rem,4vw,4rem)))]"
    >
      <LandingMotion>{children}</LandingMotion>
      <SiteFooter />
    </div>
  );
}
