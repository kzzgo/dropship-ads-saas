/**
 * Rate limit in-memory de ventana deslizante.
 * LIMITACIÓN (serverless): el Map vive por instancia/lambda, no es global; con
 * varias instancias el límite efectivo es mayor y se reinicia en cada cold start.
 * Es un freno básico anti-abuso, no una garantía; para límites estrictos usar un store compartido.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return function isLimited(key: string): boolean {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    if (recent.length > 0) hits.set(key, recent);
    if (hits.size > 10_000) {
      for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    return recent.length > limit;
  };
}

/** IP del cliente a partir de cabeceras de proxy (best effort). */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "unknown";
}
