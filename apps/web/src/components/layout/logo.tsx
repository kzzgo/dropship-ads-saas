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
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Radar className="size-4" aria-hidden />
      </span>
      <span className="text-base">
        Ad<span className="text-brand">Radar</span>
      </span>
    </Link>
  );
}
