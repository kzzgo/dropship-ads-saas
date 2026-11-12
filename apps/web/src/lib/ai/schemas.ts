import { z } from "zod";

/**
 * Formatos de salida = aspect ratios que acepta `kie_create_image` (tools.ts)
 * y que ya ofrecía la UI. "4:5" se retira porque kie no lo soporta.
 */
export const FORMATS = ["1:1", "3:4", "9:16"] as const;
export type GeneratorFormat = (typeof FORMATS)[number];
export const DEFAULT_FORMAT: GeneratorFormat = "1:1";

export const PRODUCT_URL_MAX = 2048;

/** URL http(s), recortada, máx. 2048. */
export const productUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(PRODUCT_URL_MAX)
  .refine((v) => {
    try {
      const u = new URL(v);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL no válida (solo http o https)");

/**
 * Campos del generador (dentro de `input`). Ambos opcionales a nivel de
 * esquema para mantener compatibilidad con clientes previos: la URL es
 * opcional (con source_ad_id o sin él) y el formato cae a "1:1".
 */
export const generatorFieldsSchema = z.object({
  product_url: productUrlSchema.optional(),
  format: z.enum(FORMATS).default(DEFAULT_FORMAT),
});
export type GeneratorFields = z.infer<typeof generatorFieldsSchema>;

/** Devuelve errores por campo: { campo: mensaje }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    out[key] ??= issue.message;
  }
  return out;
}

/** Valida en cliente/servidor; "" en product_url se trata como ausente. */
export function parseGeneratorFields(raw: { product_url?: unknown; format?: unknown }) {
  const url =
    typeof raw.product_url === "string" && raw.product_url.trim() === ""
      ? undefined
      : raw.product_url;
  return generatorFieldsSchema.safeParse({ product_url: url, format: raw.format });
}

export const RUN_INPUT_MAX_BYTES = 16 * 1024;

/**
 * `input` de POST /api/generator/runs: solo claves en lista blanca (el resto se descarta con
 * `.strip()`), con longitudes acotadas. product_url/format se validan aparte (generatorFieldsSchema).
 */
export const runInputExtrasSchema = z
  .object({
    product_name: z.string().max(200).optional(),
    brief: z.string().max(4000).optional(),
    resolution: z.string().max(20).optional(),
    duration: z.enum(["5", "10"]).optional(),
    source_ad_id: z.string().max(100).optional(),
  })
  .strip();
