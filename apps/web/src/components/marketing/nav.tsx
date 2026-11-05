import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PulseMark } from "@/components/layout/logo";
import { BRAND_NAME } from "@/lib/brand";

export function MarketingNav({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="absolute inset-x-0 top-0 z-40 h-17">
      <div className="mx-auto flex h-full w-full max-w-5xl items-center gap-6 px-6">
        <a
          className="mr-auto inline-flex items-center gap-2.5"
          href="#top"
          aria-label={BRAND_NAME}
        >
          <PulseMark className="h-[1.625rem] w-[1.8rem] text-foreground" />
          <span className="text-[1.05rem] font-semibold tracking-[-0.02em]">
            {BRAND_NAME}
          </span>
        </a>
        {signedIn ? (
          <Button variant="action" size="sm" className="h-9 px-4" asChild>
            <Link href="/ads">Ir al panel</Link>
          </Button>
        ) : (
          <>
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
              Entrar
            </Link>
            <Button variant="action" size="sm" className="h-9 px-4" asChild>
              <Link href="/login">Empezar</Link>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
