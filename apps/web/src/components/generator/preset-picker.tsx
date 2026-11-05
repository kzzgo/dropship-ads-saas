import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type PresetRow = {
  id: string;
  name: string;
  source_filename: string | null;
  frontmatter?: { type?: string; style?: string } | null;
};

export function PresetPicker({
  presets,
  value,
  onChange,
}: {
  presets: PresetRow[];
  value: string;
  onChange: (id: string) => void;
}) {
  if (presets.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        Aún no tienes presets. Importa uno .md para empezar.
      </p>
    );
  }
  return (
    <div role="radiogroup" aria-label="Preset" className="space-y-2">
      {presets.map((p) => {
        const isVideo = p.frontmatter?.type === "video";
        const selected = p.id === value;
        return (
          <div
            key={p.id}
            role="radio"
            aria-checked={selected}
            aria-disabled={isVideo || undefined}
            tabIndex={isVideo ? -1 : 0}
            onClick={() => !isVideo && onChange(p.id)}
            onKeyDown={(e) => {
              if (isVideo) return;
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                onChange(p.id);
              }
            }}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-lg border p-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              selected && "border-primary bg-brand-subtle",
              isVideo && "cursor-not-allowed opacity-60",
            )}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{p.name}</p>
              {p.frontmatter?.style ? (
                <p className="text-xs text-muted-foreground">{p.frontmatter.style}</p>
              ) : null}
            </div>
            {isVideo ? (
              <Badge variant="soon" size="sm">Vídeo · Pronto</Badge>
            ) : (
              <Badge variant="neutral" size="sm">Imagen</Badge>
            )}
          </div>
        );
      })}
    </div>
  );
}
