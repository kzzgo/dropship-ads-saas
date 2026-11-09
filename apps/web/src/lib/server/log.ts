import { createHash, randomUUID } from "node:crypto";

/**
 * Logger JSON estructurado (una línea por evento, a stdout/stderr).
 * Reglas: sin PII ni secretos. El user id solo sale como hash truncado;
 * los campos extra con nombres sensibles se redactan y los mensajes de error
 * se sanean (emails, tokens, JWT) y se truncan.
 */

export type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEY =
  /(key|token|secret|password|passwd|authorization|cookie|email|phone|ciphertext|iv|apikey|api_key)/i;
const MAX_MESSAGE = 300;

/** Hash estable y no reversible del user id (sha256 truncado a 16 hex). */
export function hashUserId(userId: string | null | undefined): string | null {
  if (!userId) return null;
  const salt = process.env.LOG_HASH_SALT ?? "";
  return createHash("sha256").update(`${salt}${userId}`).digest("hex").slice(0, 16);
}

/** Elimina patrones típicos de PII/secretos de un texto libre. */
export function scrubText(input: string): string {
  return input
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]")
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, "[jwt]")
    .replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, "$1 [redacted]")
    .replace(/\b(sk|shpat|shpss|shpca|key)[-_][A-Za-z0-9_-]{8,}/gi, "[secret]")
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[redacted]")
    .slice(0, MAX_MESSAGE);
}

/** Resumen seguro de un error desconocido: nombre + mensaje saneado. */
export function describeError(err: unknown): { name: string; message: string } {
  if (err instanceof Error) {
    return { name: err.name, message: scrubText(err.message) };
  }
  if (typeof err === "string") return { name: "string", message: scrubText(err) };
  return { name: typeof err, message: "non-error value thrown" };
}

function sanitizeExtra(extra: Record<string, unknown> | undefined) {
  const out: Record<string, string | number | boolean | null> = {};
  if (!extra) return out;
  for (const [k, v] of Object.entries(extra)) {
    if (SENSITIVE_KEY.test(k)) {
      out[k] = "[redacted]";
    } else if (typeof v === "string") {
      out[k] = scrubText(v);
    } else if (typeof v === "number" || typeof v === "boolean" || v === null) {
      out[k] = v;
    }
    // objetos/arrays se descartan: evita filtrar payloads completos
  }
  return out;
}

export function writeLog(
  level: LogLevel,
  fields: Record<string, unknown>,
  sink: (line: string) => void = level === "error" ? console.error : console.log,
) {
  sink(JSON.stringify({ ts: new Date().toISOString(), level, ...fields }));
}

export type RequestLogger = {
  requestId: string;
  route: string;
  setUser(userId: string | null | undefined): void;
  info(event: string, extra?: Record<string, unknown>): void;
  warn(event: string, extra?: Record<string, unknown>): void;
  error(event: string, err?: unknown, extra?: Record<string, unknown>): void;
};

/** Logger ligado a una petición: request id (cabecera x-request-id o nuevo), ruta y hash del usuario. */
export function createRequestLogger(
  req: Request | undefined,
  route: string,
  userId?: string | null,
  sink?: (line: string) => void,
): RequestLogger {
  const incoming = req?.headers.get("x-request-id") ?? "";
  const requestId = /^[A-Za-z0-9._-]{8,64}$/.test(incoming) ? incoming : randomUUID();
  let userHash = hashUserId(userId);

  const base = () => ({ requestId, route, user: userHash });
  return {
    requestId,
    route,
    setUser(id) {
      userHash = hashUserId(id);
    },
    info: (event, extra) =>
      writeLog("info", { event, ...base(), ...sanitizeExtra(extra) }, sink),
    warn: (event, extra) =>
      writeLog("warn", { event, ...base(), ...sanitizeExtra(extra) }, sink),
    error: (event, err, extra) =>
      writeLog(
        "error",
        {
          event,
          ...base(),
          ...(err === undefined ? {} : { err: describeError(err) }),
          ...sanitizeExtra(extra),
        },
        sink,
      ),
  };
}
