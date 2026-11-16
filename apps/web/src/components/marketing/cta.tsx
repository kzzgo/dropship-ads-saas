import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { MagneticRoot } from "@/components/ui/magnetic-root";
import { cn } from "@/lib/utils";

/**
 * Botones de la landing (brief): cuadrados, lima #C8FF45 en el primario; el relleno se desplaza en hover
 * (CSS, 200–350 ms) y el primario lleva el tirón magnético de Amicro (carga diferida, solo puntero fino
 * y sin reduced-motion). Son enlaces (`Link`/`a`), no `button`.
 */
const base =
  "ws-btn group/btn relative inline-flex h-11 items-center justify-center gap-2 overflow-hidden px-5 text-[0.8125rem] font-medium tracking-[-0.005em] outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]";

export function LimeLink({
  href,
  children,
  className,
  size = "md",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <MagneticRoot asChild magnetic>
      <Link
        href={href}
        className={cn(base, "ws-btn--lime bg-[var(--lime)] text-[#080808]", size === "lg" && "h-14 px-8 text-base", className)}
      >
        <span className="relative z-10">{children}</span>
        <ArrowRight className="relative z-10 size-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden />
      </Link>
    </MagneticRoot>
  );
}

export function GhostLink({ href, children, className, play = false }: { href: string; children: React.ReactNode; className?: string; play?: boolean }) {
  return (
    <a href={href} className={cn(base, "ws-btn--ghost border border-border text-foreground", className)}>
      <span className="relative z-10">{children}</span>
      {play ? <Play className="relative z-10 size-3" aria-hidden /> : <ArrowRight className="relative z-10 size-3.5" aria-hidden />}
    </a>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="group/tl mt-8 inline-flex items-center gap-2 text-[0.9688rem] text-[var(--lime)]">
      <span className="border-b border-transparent pb-px transition-[border-color] duration-300 group-hover/tl:border-[var(--lime)]">{children}</span>
      <ArrowRight className="size-3.5 transition-transform duration-300 group-hover/tl:translate-x-1" aria-hidden />
    </a>
  );
}
