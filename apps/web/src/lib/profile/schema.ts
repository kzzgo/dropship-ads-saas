import { z } from "zod";

export const USERNAME_RE = /^[a-z0-9_]{3,30}$/;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const SOCIAL_KEYS = ["instagram", "tiktok", "x", "youtube"] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(USERNAME_RE, "Usa 3–30 caracteres: minúsculas, números o _");

const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Escribe tu nombre")
  .max(60, "Máximo 60 caracteres");

const bioSchema = z.string().max(280, "Máximo 280 caracteres");

/** URL http/https opcional; la cadena vacía se convierte en null. */
const optionalUrl = z
  .string()
  .trim()
  .max(300, "URL demasiado larga")
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, "Introduce una URL válida (http o https)")
  .transform((v) => (v ? v : null))
  .nullable();

/** Handle sin @ inicial, ≤ 50; vacío → null. */
const handleSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/^@+/, ""))
  .pipe(z.string().max(50, "Máximo 50 caracteres"))
  .transform((v) => (v ? v : null))
  .nullable();

export const socialsSchema = z.object({
  instagram: handleSchema.optional(),
  tiktok: handleSchema.optional(),
  x: handleSchema.optional(),
  youtube: handleSchema.optional(),
});

export const profileUpdateSchema = z.object({
  username: usernameSchema,
  display_name: displayNameSchema,
  bio: bioSchema.transform((v) => (v.trim() ? v.trim() : null)).nullable(),
  website: optionalUrl,
  store_url: optionalUrl,
  socials: socialsSchema,
  avatar_path: z.string().max(300).nullable().optional(),
});

export type ProfileUpdateInput = z.input<typeof profileUpdateSchema>;
export type ProfileUpdate = z.output<typeof profileUpdateSchema>;

export type Profile = {
  username: string | null;
  display_name: string;
  bio: string | null;
  website: string | null;
  store_url: string | null;
  socials: Partial<Record<SocialKey, string | null>>;
  avatar_path: string | null;
};

/** Valida tipo y tamaño de un avatar antes de subirlo. Devuelve mensaje de error o null. */
export function validateAvatarFile(file: { type: string; size: number }): string | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) {
    return "Formato no válido: usa PNG, JPG o WebP";
  }
  if (file.size > AVATAR_MAX_BYTES) return "La imagen supera los 2 MB";
  return null;
}

/** Violación de unicidad de Postgres. */
export function isUniqueViolation(error: { code?: string } | null | undefined): boolean {
  return error?.code === "23505";
}
