import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

// = docs/specs/design/logo/winsignal-pulse-mark-mono.svg
export function PulseMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="16 16 36 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 20v24" strokeWidth={5} />
      <path d="M30 26c6 0 10 4 10 6s-4 6-10 6" strokeWidth={4} />
      <path d="M30 20c12 0 18 7 18 12s-6 12-18 12" strokeWidth={3.5} opacity={0.85} />
    </svg>
  );
}

export function Logo({
  href = "/ads",
  className,
}: {
  href?: string;
  /** Se acepta pero se ignora: el tema es solo dark. */
  variant?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}
    >
      <span className="grid size-8 place-items-center rounded-lg border border-action-border bg-logo-gradient text-foreground shadow-glow-white">
        <PulseMark className="h-[18px] w-5 drop-shadow-[0_0_3px_oklch(1_0_0/0.45)]" />
      </span>
      <span className="text-lg font-semibold tracking-[-0.02em] text-foreground">
        {BRAND_NAME}
      </span>
    </Link>
  );
}
