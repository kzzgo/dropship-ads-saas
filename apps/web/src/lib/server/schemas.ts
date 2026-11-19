import { z } from "zod";
import { normalizeShopDomain } from "@/lib/shopify/shop-domain";

/** PUT /api/keys */
export const keyPutSchema = z.object({
  provider: z.enum(["claude", "kie"], {
    error: "provider must be 'claude' or 'kie'",
  }),
  apiKey: z.string().trim().min(1, "apiKey is required").max(512),
});

/** DELETE /api/keys?provider= */
export const keyDeleteSchema = z.object({
  provider: z.enum(["claude", "kie"]),
});

/** POST /api/onboarding/complete — sin campos obligatorios; rechaza basura. */
export const onboardingCompleteSchema = z
  .object({})
  .strict()
  .or(z.null())
  .or(z.undefined());

/** GET /api/shopify/install?shop=&next= */
export const shopifyInstallQuerySchema = z.object({
  shop: z
    .string({ error: "shop requerido" })
    .max(255)
    .refine((s) => normalizeShopDomain(s) !== null, "shop inválido"),
  next: z.string().max(32).optional(),
});

const presetFilename = z
  .string()
  .max(200)
  .regex(/^[^/\\\0]+$/, "filename inválido");

/** POST /api/generator/presets (JSON) */
export const presetJsonSchema = z.object({
  filename: presetFilename.optional(),
  content: z.string().min(1, "content requerido").max(200_000),
});

/** Nombre de fichero del multipart. */
export const presetUploadNameSchema = presetFilename.refine(
  (n) => n.toLowerCase().endsWith(".md"),
  "only .md presets are supported",
);

/** POST /api/generator/webhooks/kie?generationId=&token= */
export const kieWebhookQuerySchema = z.object({
  generationId: z.string().uuid(),
  token: z.string().min(1).max(256),
});

/** Body del webhook de kie: el taskId llega en `data.taskId` o `taskId`. */
export const kieWebhookBodySchema = z
  .object({
    taskId: z.string().min(1).max(256).optional(),
    data: z.object({ taskId: z.string().min(1).max(256).optional() }).passthrough().optional(),
  })
  .passthrough()
  .refine((b) => Boolean(b.data?.taskId ?? b.taskId), { message: "taskId required" })
  .transform((b) => ({ taskId: (b.data?.taskId ?? b.taskId) as string }));
