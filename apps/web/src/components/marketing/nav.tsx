import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MagneticButton } from "@/components/amicro/magnetic-button";
import { PulseMark } from "@/components/layout/logo";
import { BRAND_NAME } from "@/lib/brand";

const LINKS = [
  { href: "#producto", label: "Producto" },
  { href: "#como", label: "Cómo" },
  { href: "#precios", label: "Precios" },
  { href: "#faq", label: "FAQ" },
];

export function MarketingNav({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 h-17 border-b border-border bg-background/70 backdrop-blur-[14px]">
      <div className="mx-auto flex h-full w-(--ws-frame) items-center gap-6">
        <a
          className="mr-auto inline-flex items-center gap-2.5"
          href="#top"
          aria-label={BRAND_NAME}
        >
          <span className="grid size-7 place-items-center rounded-lg border border-action-border bg-logo-gradient text-foreground shadow-glow-white">
            <PulseMark className="h-4 w-4.5" />
          </span>
          <span className="text-[1.05rem] font-semibold tracking-[-0.02em]">
            {BRAND_NAME}
          </span>
        </a>
        <nav
          className="hidden gap-6 text-sm text-muted-foreground md:flex"
          aria-label="Principal"
        >
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <MagneticButton>
        <Button variant="action" size="sm" className="h-9 px-4" asChild>
          {signedIn ? (
            <Link href="/ads">Ir al panel</Link>
          ) : (
            <Link href="/login">Empezar gratis</Link>
          )}
        </Button>
        </MagneticButton>
      </div>
    </header>
  );
}
