import Link from "next/link";
import { Radar } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/ads",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-logo-gradient text-brand-foreground">
        <Radar className="size-4" aria-hidden />
      </span>
      <span className="text-base">
        AdRadar
      </span>
    </Link>
  );
}
