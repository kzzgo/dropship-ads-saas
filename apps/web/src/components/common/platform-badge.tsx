import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = { sm: "size-5 [&>svg]:size-3", md: "size-8 [&>svg]:size-4" } as const;

/** Insignia de plataforma. Por ahora solo Shopify (fase 1). */
export function PlatformBadge({
  platform,
  size = "sm",
  className,
}: {
  platform: "shopify";
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={platform === "shopify" ? "Shopify" : platform}
      className={cn(
        "grid shrink-0 place-items-center rounded-lg bg-platform-shopify text-white",
        SIZES[size],
        className,
      )}
    >
      <ShoppingBag aria-hidden />
    </span>
  );
}
