import { createServiceClient } from "../supabase/server";

const BUCKET = "generations";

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
    const contentType = res.headers.get("content-type") ?? "application/octet-stream";
    const ext = guessExt(contentType, url);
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

function guessExt(contentType: string, url: string): string {
  if (contentType.includes("mp4")) return ".mp4";
  if (contentType.includes("webm")) return ".webm";
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("jpeg") || contentType.includes("jpg")) return ".jpg";
  if (contentType.includes("webp")) return ".webp";
  const m = url.match(/\.(png|jpg|jpeg|webp|mp4|webm)(\?|$)/i);
  return m ? `.${m[1]!.toLowerCase()}` : ".bin";
}

/** Short-lived signed URLs for private bucket previews. */
export async function signStoragePaths(
  paths: string[],
  expiresInSec = 3600,
): Promise<string[]> {
  if (paths.length === 0) return [];
  const supabase = createServiceClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, expiresInSec);
  if (error || !data) return [];
  return data.flatMap((d) => (d.signedUrl ? [d.signedUrl] : []));
}
