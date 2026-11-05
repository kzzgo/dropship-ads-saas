"use client";

import Image from "next/image";
import { useState } from "react";
import { Download, Play } from "lucide-react";
import type { Ad } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FORMAT_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const VIDEO_RE = /\.(mp4|webm|mov)(\?|$)/i;

export function AdMedia({ ad }: { ad: Ad }) {
  const urls = ad.media_urls.length ? ad.media_urls : ad.thumb_url ? [ad.thumb_url] : [];
  const [active, setActive] = useState(0);
  const current = urls[active];
  const videoUrl = ad.is_video ? urls.find((u) => VIDEO_RE.test(u)) : undefined;
  const images = urls.filter((u) => !VIDEO_RE.test(u));
  const poster = ad.thumb_url ?? images[0];

  return (
    <div className="overflow-hidden rounded-xl border bg-muted">
      <div className="relative aspect-[4/5]">
        {videoUrl ? (
          <video
            controls
            muted
            playsInline
            preload="metadata"
            poster={poster}
            src={videoUrl}
            className="size-full object-cover"
          />
        ) : current ? (
          <>
            <Image
              src={current}
              alt={ad.headline}
              fill
              unoptimized
              sizes="(min-width:1024px) 40vw, 100vw"
              className="object-cover"
            />
            {ad.is_video ? (
              <span
                aria-hidden
                className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white opacity-60 backdrop-blur"
              >
                <Play className="size-6 fill-current" />
              </span>
            ) : null}
          </>
        ) : null}
      </div>
      {ad.format === "carousel" && images.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto p-2">
          {images.map((u, i) => (
            <button
              key={u}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "relative size-14 shrink-0 overflow-hidden rounded-md border",
                i === active && "ring-2 ring-primary",
              )}
            >
              <Image src={u} alt="" fill unoptimized sizes="56px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex items-center justify-between border-t bg-card p-2">
        <Badge variant="outline" size="md">
          {FORMAT_LABELS[ad.format]}
        </Badge>
        {current ? (
          <Button variant="ghost" size="xs" asChild>
            {/* INTEGRATION(storage): URL firmada */}
            <a href={videoUrl ?? current} download>
              <Download aria-hidden /> Descargar
            </a>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
