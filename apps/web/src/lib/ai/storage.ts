import { createServiceClient } from "../supabase/server";

const BUCKET = "generations";

/** Mapa cerrado de tipos aceptados por el bucket `generations` → extensión de archivo. */
const MIME_TO_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};
const EXT_TO_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
};

/** El medio descargado no es de un tipo que acepte el bucket (no se sube). */
export class UnsupportedMediaTypeError extends Error {
  constructor() {
    super("Unsupported media type");
    this.name = "UnsupportedMediaTypeError";
  }
}

/**
 * Content-Type a usar en el upload: normaliza el header (sin parámetros, minúsculas,
 * `image/jpg` → `image/jpeg`); si no está en la lista cerrada, deriva de la extensión de la URL.
 * Devuelve `null` si no encaja.
 */
export function resolveUploadContentType(header: string | null, url: string): string | null {
  let base = (header ?? "").split(";")[0]!.trim().toLowerCase();
  if (base === "image/jpg") base = "image/jpeg";
  if (Object.prototype.hasOwnProperty.call(MIME_TO_EXT, base)) return base;
  let pathname = url;
  try {
    pathname = new URL(url).pathname;
  } catch {
    pathname = url.split(/[?#]/)[0]!;
  }
  const m = pathname.match(/\.([a-z0-9]+)$/i);
  const ext = m?.[1]?.toLowerCase();
  return ext && Object.prototype.hasOwnProperty.call(EXT_TO_MIME, ext) ? EXT_TO_MIME[ext]! : null;
}

/** Download kie result URLs and upload to Supabase Storage (kie TTL = 14 days). */
export async function copyResultsToStorage(opts: {
  userId: string;
  generationId: string;
  resultUrls: string[];
}): Promise<string[]> {
  if (opts.resultUrls.length === 0) return [];
  const supabase = createServiceClient();
  const paths: string[] = [];

  for (let i = 0; i < opts.resultUrls.length; i += 1) {
    const url = opts.resultUrls[i]!;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to download kie result (${res.status})`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const contentType = resolveUploadContentType(res.headers.get("content-type"), url);
    if (!contentType) throw new UnsupportedMediaTypeError();
    const ext = MIME_TO_EXT[contentType]!;
    const path = `${opts.userId}/${opts.generationId}/${i}${ext}`;

    const { error } = await supabase.storage.from(BUCKET).upload(path, buf, {
      contentType,
      upsert: true,
    });
    if (error) throw new Error(`Storage upload failed: ${error.message}`);
    paths.push(path);
  }

  return paths;
}

/**
 * Filtra `paths` a los que pertenecen a `userId`: deben empezar exactamente por `<userId>/`,
 * no contener `..` y ser strings no vacíos. `outputs` es jsonb escribible en el pasado, así que
 * nunca se firma nada sin pasar por aquí.
 */
export function ownedStoragePaths(paths: unknown[], userId: string): string[] {
  if (!userId || !Array.isArray(paths)) return [];
  const prefix = `${userId}/`;
  return paths.filter(
    (p): p is string =>
      typeof p === "string" &&
      p.length > prefix.length &&
      p.startsWith(prefix) &&
      !p.includes(".."),
  );
}

/** Short-lived signed URLs for private bucket previews (solo paths bajo `<userId>/`). */
export async function signStoragePaths(
  paths: string[],
  userId: string,
  expiresInSec = 3600,
): Promise<string[]> {
  const owned = ownedStoragePaths(paths, userId);
  if (owned.length === 0) return [];
  const supabase = createServiceClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(owned, expiresInSec);
  if (error || !data) return [];
  return data.flatMap((d) => (d.signedUrl ? [d.signedUrl] : []));
}
