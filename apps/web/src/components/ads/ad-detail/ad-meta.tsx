import type { Ad } from "@/types";
import { PlatformBadge, PublisherIcons } from "@/components/ads/platform-badge";
import { countryFlag, countryName } from "@/lib/countries";
import { formatDateRange } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AdMeta({ ad }: { ad: Ad }) {
  const active = ad.days_active > 0;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <PlatformBadge platform={ad.platform} withLabel />
      <PublisherIcons publishers={ad.publisher_platforms} />
      <span aria-hidden className={cn("size-1.5 rounded-full", active ? "bg-success" : "bg-muted-foreground")} />
      <span className="tabular">{ad.days_active} días</span>
      <span className="tabular">{formatDateRange(ad.first_seen, ad.last_seen)}</span>
      <span className="flex flex-wrap items-center gap-2">
        {ad.countries.map((c) => (
          <span key={c} className="inline-flex items-center gap-1" title={countryName(c)}>
            <span aria-hidden>{countryFlag(c)}</span>
            <span className="sr-only">{c}</span>
            <span>{countryName(c)}</span>
          </span>
        ))}
      </span>
    </div>
  );
}
