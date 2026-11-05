"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export const BRIEF_MAX = 500;
export const ASPECT_RATIOS = ["1:1", "4:5", "9:16"] as const;

export type GeneratorValues = {
  productName: string;
  productUrl: string;
  brief: string;
  aspectRatio: string;
};

export function GeneratorForm({
  values,
  onChange,
}: {
  values: GeneratorValues;
  onChange: (patch: Partial<GeneratorValues>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="gen-product" className="text-sm font-medium">Producto</label>
        <Input
          id="gen-product"
          placeholder="Nombre del producto"
          value={values.productName}
          onChange={(e) => onChange({ productName: e.target.value })}
          required
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="gen-url" className="text-sm font-medium">URL del producto</label>
        <Input
          id="gen-url"
          type="url"
          placeholder="https://"
          value={values.productUrl}
          onChange={(e) => onChange({ productUrl: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">Opcional.</p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="gen-brief" className="text-sm font-medium">Brief</label>
        <Textarea
          id="gen-brief"
          rows={4}
          maxLength={BRIEF_MAX}
          value={values.brief}
          onChange={(e) => onChange({ brief: e.target.value })}
        />
        <p className="text-right text-xs text-muted-foreground tabular">
          {values.brief.length}/{BRIEF_MAX}
        </p>
      </div>
      <div className="space-y-1.5">
        <span id="gen-format" className="text-sm font-medium">Formato</span>
        <ToggleGroup
          type="single"
          variant="outline"
          aria-labelledby="gen-format"
          value={values.aspectRatio}
          onValueChange={(v) => v && onChange({ aspectRatio: v })}
        >
          {ASPECT_RATIOS.map((r) => (
            <ToggleGroupItem key={r} value={r} className="h-8 px-3 text-xs">
              {r}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );
}
