import { cn } from "@/lib/utils";
import { PLATFORM_LABELS, PUBLISHER_LABELS } from "@/lib/labels";
import type { PublisherPlatform } from "@/types";
import { SoonTooltip } from "@/components/ads/soon-tooltip";

type BadgePlatform = "meta" | "tiktok" | "google" | "shopify";

const NAMES: Record<BadgePlatform, string> = {
  ...PLATFORM_LABELS,
  shopify: "Shopify",
};

const COLORS: Record<BadgePlatform, string> = {
  meta: "text-platform-meta",
  tiktok: "text-platform-tiktok-red",
  google: "text-platform-google",
  shopify: "text-platform-shopify",
};

function Glyph({ platform, className }: { platform: BadgePlatform; className?: string }) {
  const common = { viewBox: "0 0 24 24", fill: "currentColor", className, "aria-hidden": true } as const;
  switch (platform) {
    case "meta":
      return (
        <svg {...common}>
          <path d="M6.9 6C4.6 6 2 9.4 2 13.6c0 2.6 1.1 4.4 3.1 4.4 1.5 0 2.5-.8 4.3-3.6l1.1-1.8c.4-.7.9-1.4 1.4-2.1-1.3-2.2-2.4-3.1-5-3.1zm0 2c1.3 0 2.3.9 3.7 3.2l-.9 1.5c-1.4 2.2-2 2.9-2.7 2.9-.9 0-1.4-.9-1.4-2.5C4.6 10.4 5.7 8 6.9 8zM17.1 6c-1.7 0-3 1.1-4.7 3.6l-.1.2c.5.7 1 1.5 1.5 2.3l.1-.2C15.2 9.6 16.1 8 17.1 8c1.3 0 2.3 2.4 2.3 4.7 0 1.6-.5 2.5-1.4 2.5-.7 0-1.3-.6-2.7-2.9l-1.5-2.4c-.2-.3-.3-.5-.5-.8-.5.7-1 1.4-1.4 2.1l.9 1.5c1.8 2.9 2.8 3.7 4.7 3.7 2 0 3.1-1.8 3.1-4.4C22 9.4 19.4 6 17.1 6z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common}>
          <path d="M16.6 3c.3 2.3 1.6 3.7 3.9 3.8v2.8c-1.3.1-2.5-.3-3.8-1.1v5.1c0 6.5-7 8.5-9.8 3.9-1.8-3-.7-8.2 5-8.4v3c-.4.1-.9.2-1.3.4-1.3.4-2 1.2-1.8 2.6.4 2.6 5.1 3.4 4.7-1.7V3h3.1z" />
        </svg>
      );
    case "google":
      return (
        <svg {...common}>
          <path d="M12.2 10.2v3.8h5.4c-.2 1.3-1.6 3.8-5.4 3.8a6 6 0 0 1 0-12c1.9 0 3.1.8 3.8 1.5l2.6-2.5A9.6 9.6 0 0 0 12.2 2.4a9.8 9.8 0 1 0 0 19.6c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6h-9.2z" />
        </svg>
      );
    case "shopify":
      return (
        <svg {...common}>
          <path d="M5.5 7.5h13l1 13.5h-15l1-13.5zm3.5 0V6a3 3 0 0 1 6 0v1.5h-1.8V6a1.2 1.2 0 0 0-2.4 0v1.5H9z" />
        </svg>
      );
  }
}

export function PlatformBadge({
  platform,
  size = "md",
  withLabel = false,
  soon = false,
  className,
}: {
  platform: BadgePlatform;
  size?: "sm" | "md";
  withLabel?: boolean;
  soon?: boolean;
  className?: string;
}) {
  const name = NAMES[platform];
  const badge = (
    <span
      className={cn("inline-flex items-center gap-1.5", soon && "opacity-50", className)}
    >
      <span
        title={name}
        aria-label={name}
        role="img"
        className={cn(
          "grid shrink-0 place-items-center rounded-md bg-muted",
          size === "sm" ? "size-5" : "size-6",
          COLORS[platform],
        )}
      >
        <Glyph platform={platform} className={size === "sm" ? "size-3" : "size-3.5"} />
      </span>
      {withLabel ? <span className="text-sm font-medium text-foreground">{name}</span> : null}
    </span>
  );
  return soon ? <SoonTooltip>{badge}</SoonTooltip> : badge;
}

function PublisherGlyph({ publisher }: { publisher: PublisherPlatform }) {
  const label = PUBLISHER_LABELS[publisher];
  const common = { viewBox: "0 0 24 24", className: "size-3", role: "img", "aria-label": label } as const;
  switch (publisher) {
    case "facebook":
      return (
        <svg {...common} fill="currentColor">
          <title>{label}</title>
          <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8s-1.3-.2-2.5-.2c-2.6 0-4.2 1.5-4.2 4.3v2.6H7.4v3.3h2.8V22z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
          <title>{label}</title>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "messenger":
      return (
        <svg {...common} fill="currentColor">
          <title>{label}</title>
          <path d="M12 2C6.5 2 2 6.2 2 11.4c0 2.9 1.4 5.5 3.6 7.2V22l3.3-1.8c.9.3 2 .4 3.1.4 5.5 0 10-4.2 10-9.4S17.5 2 12 2zm1 12.6-2.5-2.7-4.9 2.7 5.4-5.7 2.6 2.7 4.8-2.7-5.4 5.7z" />
        </svg>
      );
    case "audience_network":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
          <title>{label}</title>
          <circle cx="12" cy="12" r="2" />
          <circle cx="5" cy="6" r="2" />
          <circle cx="19" cy="6" r="2" />
          <circle cx="12" cy="20" r="2" />
          <path d="M6.5 7.5 10.5 10.5M17.5 7.5 13.5 10.5M12 14v4" />
        </svg>
      );
  }
}

export function PublisherIcons({
  publishers,
  className,
}: {
  publishers: string[];
  className?: string;
}) {
  const known = publishers.filter((p): p is PublisherPlatform => p in PUBLISHER_LABELS);
  if (!known.length) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 text-muted-foreground", className)}>
      {known.map((p) => (
        <PublisherGlyph key={p} publisher={p} />
      ))}
    </span>
  );
}
