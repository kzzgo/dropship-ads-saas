/**
 * Rate limit in-memory de ventana deslizante.
 * LIMITACIÓN (serverless): el Map vive por instancia/lambda, no es global; con
 * varias instancias el límite efectivo es mayor y se reinicia en cada cold start.
 * Es un freno básico anti-abuso, no una garantía; para límites estrictos usar un store compartido.
 */
export interface RateLimiterOptions {
  /** Tope duro de claves distintas. */
  maxKeys?: number;
  /** Cada cuánto se recorre el Map para purgar claves expiradas. */
  purgeIntervalMs?: number;
  /** Reloj inyectable (tests). */
  now?: () => number;
}

export const RATE_LIMIT_MAX_KEYS = 10_000;
export const RATE_LIMIT_PURGE_INTERVAL_MS = 30_000;

export function createRateLimiter(limit: number, windowMs: number, opts: RateLimiterOptions = {}) {
  const maxKeys = opts.maxKeys ?? RATE_LIMIT_MAX_KEYS;
  const purgeIntervalMs = opts.purgeIntervalMs ?? RATE_LIMIT_PURGE_INTERVAL_MS;
  const clock = opts.now ?? Date.now;
  const hits = new Map<string, number[]>();
  let lastPurge = clock();

  function purge(now: number) {
    lastPurge = now;
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }

  function isLimited(key: string): boolean {
    const now = clock();
    if (now - lastPurge >= purgeIntervalMs) purge(now);

    const existing = hits.get(key);
    if (!existing) {
      if (hits.size >= maxKeys) {
        // Criterio: con el Map lleno se purga una vez y, si sigue lleno, se RECHAZA la clave nueva
        // (fail-closed) en vez de crecer sin control o expulsar claves de otros.
        purge(now);
        if (hits.size >= maxKeys) return true;
      }
      if (limit <= 0) return true;
      hits.set(key, [now]);
      return false;
    }

    const recent = existing.filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      // Ya limitada: no se almacena el timestamp de la petición rechazada.
      hits.set(key, recent);
      return true;
    }
    recent.push(now);
    hits.set(key, recent);
    return false;
  }

  /** Nº de claves almacenadas (diagnóstico/tests). */
  isLimited.size = () => hits.size;
  /** Timestamps almacenados para una clave (diagnóstico/tests). */
  isLimited.hitsFor = (key: string): number => hits.get(key)?.length ?? 0;
  return isLimited;
}

/** IP del cliente a partir de cabeceras de proxy (best effort). */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "unknown";
}
