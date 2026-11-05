import { createHmac, timingSafeEqual } from "node:crypto";

function safeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function safeEqualBase64(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, "base64");
    const bb = Buffer.from(b, "base64");
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

/**
 * Verifica el HMAC del callback OAuth (query string sin hmac/signature).
 * Shopify firma con HMAC-SHA256 hex del query ordenado.
 */
export function verifyOAuthHmac(
  query: Record<string, string | string[] | undefined>,
  secret: string,
): boolean {
  const hmacRaw = query.hmac;
  if (typeof hmacRaw !== "string" || !hmacRaw) return false;

  const entries: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (key === "hmac" || key === "signature") continue;
    if (value === undefined) continue;
    const v = Array.isArray(value) ? value.join(",") : value;
    entries.push(`${key}=${v}`);
  }
  entries.sort();
  const message = entries.join("&");
  const digest = createHmac("sha256", secret).update(message, "utf8").digest("hex");
  return safeEqualHex(digest, hmacRaw);
}

/**
 * Verifica X-Shopify-Hmac-Sha256 sobre el body crudo (base64).
 */
export function verifyWebhookHmac(
  rawBody: string | Buffer,
  hmacHeader: string | null | undefined,
  secret: string,
): boolean {
  if (!hmacHeader) return false;
  const digest = createHmac("sha256", secret)
    .update(typeof rawBody === "string" ? rawBody : rawBody)
    .digest("base64");
  return safeEqualBase64(digest, hmacHeader);
}
