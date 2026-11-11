import { createHmac, timingSafeEqual } from "node:crypto";

/** Prefijo de separación de dominio: el mismo secreto no firma otra cosa con el mismo formato. */
const DOMAIN = "kie-webhook:";

/** Token por generación: HMAC-SHA256(KIE_WEBHOOK_SECRET, "kie-webhook:" + generationId) en hex. Sin estado en BD. */
export function signKieWebhookToken(generationId: string, secret: string): string {
  return createHmac("sha256", secret).update(DOMAIN + generationId).digest("hex");
}

/** Comparación en tiempo constante; devuelve false (sin lanzar) si el formato o la longitud no coinciden. */
export function verifyKieWebhookToken(
  generationId: string,
  token: string,
  secret: string,
): boolean {
  if (!secret || !/^[0-9a-f]{64}$/i.test(token)) return false;
  const expected = Buffer.from(signKieWebhookToken(generationId, secret), "hex");
  const given = Buffer.from(token, "hex");
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}
