import "./landing.css";
import { CursorSpotlight } from "@/components/marketing/fx/cursor-spotlight";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="ws-landing relative bg-background text-[clamp(1rem,1.05vw,1.125rem)] leading-[1.55] text-foreground [--ws-frame:min(1120px,calc(100%-2*clamp(1.25rem,5vw,4.5rem)))] [--ws-gutter:clamp(1.25rem,5vw,4.5rem)]"
    >
      <div className="ws-grain" aria-hidden="true" />
      <CursorSpotlight />
      {children}
    </div>
  );
}
