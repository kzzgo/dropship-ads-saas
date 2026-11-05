/* eslint-disable @next/next/no-img-element */
import { Button } from "@/components/ui/button";
import type { Ad } from "@/types";

export function SourceAdCard({
  ad,
  onRemove,
}: {
  ad: Ad;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border p-2">
      <img
        src={ad.thumb_url ?? ad.media_urls[0]}
        alt=""
        className="size-12 shrink-0 rounded-md bg-muted object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="text-2xs text-muted-foreground">Inspirado en</p>
        <p className="truncate text-sm font-medium">{ad.advertiser}</p>
      </div>
      <Button type="button" variant="ghost" size="xs" onClick={onRemove}>
        Quitar
      </Button>
    </div>
  );
}
