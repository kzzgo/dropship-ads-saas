/* eslint-disable @next/next/no-img-element */
import { Download, ImageOff } from "lucide-react";
import { IOSSpinner } from "@/components/amicro/ios-spinner";
import { Button } from "@/components/ui/button";
import { generationErrorMessage } from "@/lib/ai/error-codes";
import type { Generation } from "@/lib/ai/types";
import { RunStatusBadge } from "@/components/generator/run-status-badge";

export type RunView = Generation & { signed_urls?: string[] };

function relativeDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const rtf = new Intl.RelativeTimeFormat("es-ES", { numeric: "auto" });
  const min = Math.round(diff / 60_000);
  if (min < 1) return "ahora";
  if (min < 60) return rtf.format(-min, "minute");
  const h = Math.round(min / 60);
  if (h < 24) return rtf.format(-h, "hour");
  return rtf.format(-Math.round(h / 24), "day");
}

export function RunCard({
  generation,
  presetName,
  onReuse,
}: {
  generation: RunView;
  presetName?: string;
  onReuse?: (input: Record<string, unknown>) => void;
}) {
  const g = generation;
  const url = g.signed_urls?.[0] ?? g.outputs?.result_urls?.[0];
  const processing = g.status !== "success" && g.status !== "fail";

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="relative aspect-square bg-muted">
        {g.status === "success" && url ? (
          <img src={url} alt="Resultado" className="size-full object-cover" />
        ) : processing ? (
          <div className="grid size-full place-items-center bg-muted">
            <IOSSpinner className="size-6 text-muted-foreground" />
          </div>
        ) : (
          <div className="grid size-full place-items-center">
            <ImageOff className="size-6 text-muted-foreground" aria-hidden />
          </div>
        )}
      </div>
      <div className="space-y-1.5 p-3">
        <RunStatusBadge status={g.status} />
        <p className="truncate text-sm font-medium">
          {presetName ?? String(g.input?.product_name ?? g.kind)}
        </p>
        <p className="text-2xs text-muted-foreground">{relativeDate(g.created_at)}</p>
        {g.status === "fail" && g.error ? (
          <p className="line-clamp-2 text-xs text-destructive">{generationErrorMessage(g.error)}</p>
        ) : null}
        {g.status === "success" ? (
          <div className="flex gap-1 pt-1">
            {url ? (
              <Button asChild variant="ghost" size="xs">
                <a href={url} download target="_blank" rel="noreferrer">
                  <Download /> Descargar
                </a>
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onReuse?.(g.input)}
            >
              Usar de nuevo
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
