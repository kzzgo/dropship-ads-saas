import "./landing.css";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="ws-landing relative bg-background text-[clamp(1rem,1.05vw,1.125rem)] leading-normal text-foreground">
      {children}
    </div>
  );
}
