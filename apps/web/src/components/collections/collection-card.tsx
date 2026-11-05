"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ImageIcon, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { Ad, Collection } from "@/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CollectionNameDialog } from "@/components/collections/collection-name-dialog";
import { DeleteCollectionDialog } from "@/components/collections/delete-collection-dialog";
import { formatDate, formatNumber } from "@/lib/format";

export function CollectionCard({
  collection,
  coverAds,
}: {
  collection: Collection;
  coverAds: Ad[];
}) {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const covers = coverAds.slice(0, 4);

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-pop">
      <Link
        href={`/collections/${collection.id}`}
        aria-label={`Abrir colección ${collection.name}`}
        className="absolute inset-0 z-0 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      />
      <div className="grid aspect-[16/10] grid-cols-2 grid-rows-2 gap-0.5 bg-muted">
        {Array.from({ length: 4 }, (_, i) => {
          const ad = covers[i];
          const src = ad ? (ad.thumb_url ?? ad.media_urls[0]) : null;
          return (
            <div key={i} className="relative grid place-items-center overflow-hidden bg-muted">
              {src ? (
                <Image src={src} alt="" fill unoptimized sizes="120px" className="object-cover" />
              ) : (
                <ImageIcon className="size-5 text-muted-foreground/50" aria-hidden />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-start justify-between gap-2 p-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{collection.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatNumber(collection.adIds.length)} anuncios · actualizada{" "}
            {formatDate(collection.updatedAt)}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative z-10 -mt-1 -mr-1"
              aria-label={`Más acciones de ${collection.name}`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setRenaming(true)}>
              <Pencil /> Renombrar
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
              <Trash2 /> Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <CollectionNameDialog
        mode="rename"
        collection={collection}
        open={renaming}
        onOpenChange={setRenaming}
      />
      <DeleteCollectionDialog collection={collection} open={deleting} onOpenChange={setDeleting} />
    </div>
  );
}
