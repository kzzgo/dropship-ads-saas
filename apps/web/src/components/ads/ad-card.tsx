import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { Ad, Advertiser } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { COUNTRY_LABELS, FORMAT_LABELS } from "@/lib/labels";

function Facebook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8s-1.3-.2-2.5-.2c-2.6 0-4.2 1.5-4.2 4.3v2.6H7.4v3.3h2.8V22z" />
    </svg>
  );
}

function Instagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
import { SaveToCollection } from "@/components/ads/save-to-collection";

export function AdCard({
  ad,
  advertiser,
}: {
  ad: Ad;
  advertiser?: Advertiser | null;
}) {
  return (
    <Card className="overflow-hidden gap-0 py-0">
      <Link href={`/ads/${ad.id}`} className="block">
        <div className="relative aspect-[4/5] bg-muted">
          <Image
            src={ad.creativeThumbUrl}
            alt={ad.headline}
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, 25vw"
            unoptimized
          />
          <div className="absolute top-2 left-2 flex gap-1">
            <Badge variant="secondary" className="backdrop-blur">
              {FORMAT_LABELS[ad.format]}
            </Badge>
          </div>
          <div className="absolute top-2 right-2 flex gap-1">
            {ad.platforms.includes("facebook") && (
              <span className="rounded-full bg-black/60 p-1 text-white">
                <Facebook className="size-3.5" />
              </span>
            )}
            {ad.platforms.includes("instagram") && (
              <span className="rounded-full bg-black/60 p-1 text-white">
                <Instagram className="size-3.5" />
              </span>
            )}
          </div>
        </div>
      </Link>
      <CardHeader className="gap-1 px-3 pt-3 pb-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {advertiser && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={advertiser.logoUrl}
              alt=""
              className="size-5 rounded-full"
            />
          )}
          <span className="truncate font-medium text-foreground">
            {ad.pageName}
          </span>
        </div>
        <Link
          href={`/ads/${ad.id}`}
          className="line-clamp-2 text-sm font-medium leading-snug hover:underline"
        >
          {ad.headline}
        </Link>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-1.5 px-3 pb-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" />
          {ad.daysActive}d activos
        </span>
        <span>·</span>
        <span>{COUNTRY_LABELS[ad.country]}</span>
        <span>·</span>
        <span>Eng {ad.engagementScore}</span>
      </CardContent>
      <CardFooter className="px-3 pb-3">
        <SaveToCollection adId={ad.id} />
      </CardFooter>
    </Card>
  );
}
