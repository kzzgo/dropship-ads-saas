"use client";

import Image from "next/image";
import Link from "next/link";
import { Copy, ExternalLink, Eye, Gauge, MoreHorizontal, Play } from "lucide-react";
import { toast } from "sonner";
import {
  addAdToCollectionAction,
  removeAdFromCollectionAction,
} from "@/app/(app)/collections/actions";
import type { Ad, Advertiser, Collection } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlatformBadge, PublisherIcons } from "@/components/ads/platform-badge";
import { SaveToCollection } from "@/components/ads/save-to-collection";
import { ScoreBadge } from "@/components/ads/score-badge";
import { countryFlag } from "@/lib/countries";
import { formatCompact, formatDateRange } from "@/lib/format";
import { CTA_LABELS, FORMAT_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const PILL = "inline-flex h-6 items-center gap-1 rounded-md border px-1.5";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function AdCard({
  ad,
  advertiser,
  collections = [],
  saved = false,
  density = "default",
  removeFromCollection,
}: {
  ad: Ad;
  advertiser?: Advertiser | null;
  collections?: Pick<Collection, "id" | "name" | "adIds">[];
  saved?: boolean;
  density?: "default" | "compact";
  /** Si se pasa, el menú ofrece "Quitar de la colección" (vista de colección). */
  removeFromCollection?: { id: string; name: string };
}) {
  const compact = density === "compact";
  const active = ad.days_active > 0;
  const flags = ad.countries.slice(0, 3);
  const extraFlags = ad.countries.length - flags.length;
  const detailHref = `/ads/${ad.id}`;
  const media = ad.media_urls[0] ?? ad.thumb_url;

  async function copyText() {
    try {
      await navigator.clipboard.writeText([ad.headline, ad.body].filter(Boolean).join("\n\n"));
      toast.success("Texto copiado");
    } catch {
      toast.error("No se pudo copiar el texto");
    }
  }

  async function removeFromCurrent() {
    if (!removeFromCollection) return;
    const { id, name } = removeFromCollection;
    const res = await removeAdFromCollectionAction(id, ad.id);
    if (!res.ok) {
      toast.error("No se pudo quitar el anuncio");
      return;
    }
    toast(`Quitado de «${name}»`, {
      action: {
        label: "Deshacer",
        onClick: async () => {
          const undo = await addAdToCollectionAction(id, ad.id);
          if (!undo.ok) toast.error("No se pudo deshacer");
        },
      },
    });
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-shadow hover:shadow-pop">
      <div className="space-y-2 p-3">
        {!compact ? (
          <div className="flex items-center gap-1.5 overflow-hidden text-2xs whitespace-nowrap tabular">
            <PlatformBadge platform={ad.platform} size="sm" />
            <span className={PILL} title="Score">
              <Gauge className="size-3 text-muted-foreground" aria-hidden />
              <ScoreBadge score={ad.score_total} />
            </span>
            <span className={PILL} title="Alcance UE">
              <Eye className="size-3 text-muted-foreground" aria-hidden />
              <span className="sr-only">Alcance UE:</span>
              {ad.eu_total_reach === null ? "—" : formatCompact(ad.eu_total_reach)}
            </span>
            <span className={PILL} title="Variantes">
              <Copy className="size-3 text-muted-foreground" aria-hidden />
              <span className="sr-only">Variantes:</span>
              {ad.variants_count}
            </span>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <Avatar className="size-8 ring-1 ring-border">
            {advertiser?.logoUrl ? <AvatarImage src={advertiser.logoUrl} alt="" /> : null}
            <AvatarFallback className="text-xs">{initials(ad.advertiser)}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{ad.advertiser}</span>
          <PublisherIcons publishers={ad.publisher_platforms} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Más acciones">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={detailHref}>Ver detalle</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href={ad.landing_url} target="_blank" rel="noopener noreferrer">
                  Abrir landing <ExternalLink />
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={copyText}>Copiar texto</DropdownMenuItem>
              {removeFromCollection ? (
                <DropdownMenuItem variant="destructive" onSelect={removeFromCurrent}>
                  Quitar de la colección
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span
            aria-hidden
            className={cn("size-1.5 shrink-0 rounded-full", active ? "bg-success" : "bg-muted-foreground")}
          />
          <span className="min-w-0 truncate tabular">
            {ad.days_active} días · {formatDateRange(ad.first_seen, ad.last_seen)}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-0.5" title={ad.countries.join(", ")}>
            {flags.map((c) => (
              <span key={c} aria-label={c}>
                {countryFlag(c)}
              </span>
            ))}
            {extraFlags > 0 ? <span className="tabular">+{extraFlags}</span> : null}
          </span>
        </div>

        {!compact && ad.body ? <p className="line-clamp-2 text-sm">{ad.body}</p> : null}
      </div>

      <Link href={detailHref} className="relative block aspect-[4/5] bg-muted" aria-label={`Ver detalle: ${ad.headline}`}>
        {media ? (
          <Image
            src={media}
            alt={ad.headline}
            fill
            unoptimized
            sizes="(min-width:1024px) 25vw, 100vw"
            className="object-cover"
          />
        ) : null}
        {ad.is_video ? (
          <span className="absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white backdrop-blur">
            <Play aria-hidden className="size-5 fill-current" />
          </span>
        ) : null}
        <Badge variant="inverse" size="sm" className="absolute top-2 left-2">
          {FORMAT_LABELS[ad.format]}
        </Badge>
      </Link>

      <div className="space-y-1 p-3">
        <p className="truncate text-2xs text-muted-foreground">{domainOf(ad.landing_url)}</p>
        <div className="flex items-start gap-2">
          <Link href={detailHref} className="line-clamp-2 min-w-0 flex-1 text-sm font-semibold hover:underline">
            {ad.headline}
          </Link>
          <Button variant="secondary" size="xs" asChild>
            <a href={ad.landing_url} target="_blank" rel="noopener noreferrer">
              {CTA_LABELS[ad.cta]}
            </a>
          </Button>
        </div>
      </div>

      <div className="mt-auto border-t p-2">
        <SaveToCollection
          adId={ad.id}
          collections={collections}
          saved={saved}
          variant="secondary"
          className="w-full justify-start"
        />
      </div>
    </article>
  );
}
