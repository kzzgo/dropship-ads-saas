"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FORMATS } from "@/lib/ai/schemas";

export const BRIEF_MAX = 500;

export type GeneratorValues = {
  productName: string;
  productUrl: string;
  brief: string;
  aspectRatio: string;
};

export type GeneratorErrors = Partial<Record<"product_name" | "product_url" | "format", string>>;

export function GeneratorForm({
  values,
  onChange,
  errors = {},
}: {
  errors?: GeneratorErrors;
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
          maxLength={200}
          aria-invalid={!!errors.product_name}
          aria-describedby={errors.product_name ? "gen-product-msg" : undefined}
        />
        {errors.product_name ? (
          <p id="gen-product-msg" role="alert" className="text-xs text-destructive">
            {errors.product_name}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="gen-url" className="text-sm font-medium">URL del producto</label>
        <Input
          id="gen-url"
          type="url"
          placeholder="https://"
          value={values.productUrl}
          onChange={(e) => onChange({ productUrl: e.target.value })}
          aria-invalid={!!errors.product_url}
          aria-describedby="gen-url-msg"
        />
        {errors.product_url ? (
          <p id="gen-url-msg" role="alert" className="text-xs text-destructive">
            {errors.product_url}
          </p>
        ) : (
          <p id="gen-url-msg" className="text-xs text-muted-foreground">Opcional.</p>
        )}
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
        <label id="gen-format" className="text-sm font-medium">Formato</label>
        <Select value={values.aspectRatio} onValueChange={(v) => onChange({ aspectRatio: v })}>
          <SelectTrigger aria-labelledby="gen-format" aria-invalid={!!errors.format}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FORMATS.map((r) => (
              <SelectItem key={r} value={r}>
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.format && (
          <p role="alert" className="text-xs text-destructive">{errors.format}</p>
        )}
      </div>
    </div>
  );
}
