import Link from "next/link";
import { Radar } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/ads",
  variant = "light",
  className,
}: {
  href?: string;
  variant?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}
    >
      <span className="grid size-8 place-items-center rounded-lg bg-logo-gradient">
        <Radar className="size-[18px] text-black" aria-hidden />
      </span>
      <span
        className={cn(
          "text-lg font-semibold",
          variant === "dark" ? "text-white" : "text-foreground",
        )}
      >
        {BRAND_NAME}
      </span>
    </Link>
  );
}
