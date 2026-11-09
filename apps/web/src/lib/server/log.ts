import { createHash, randomUUID } from "node:crypto";

/**
 * Logger JSON estructurado (una línea por evento, a stdout/stderr).
 * Reglas: sin PII ni secretos. El user id solo sale como hash truncado;
 * los campos extra con nombres sensibles se redactan y los mensajes de error
 * se sanean (emails, tokens, JWT) y se truncan.
 */

export type LogLevel = "info" | "warn" | "error";

const SENSITIVE_TOKENS = new Set([
  "key",
  "keys",
  "apikey",
  "token",
  "tokens",
  "secret",
  "password",
  "passwd",
  "authorization",
  "cookie",
  "email",
  "phone",
  "ciphertext",
  "iv",
  "shop",
]);
const MAX_MESSAGE = 300;

/**
 * Una clave es sensible si alguna de sus palabras (camelCase / snake / kebab) lo es,
 * o si contiene `user` + `id` consecutivos. Palabra completa: `active` o `monkeyCount`
 * no se redactan por contener "iv" o "key" dentro de otra palabra.
 */
export function isSensitiveKey(name: string): boolean {
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
  if (words.some((w) => SENSITIVE_TOKENS.has(w))) return true;
  if (words.some((w) => w === "userid")) return true;
  return words.some((w, i) => w === "user" && words[i + 1] === "id");
}

/** Hash estable y no reversible del user id (sha256 truncado a 16 hex). */
export function hashUserId(userId: string | null | undefined): string | null {
  if (!userId) return null;
  const salt = process.env.LOG_HASH_SALT ?? "";
  if (!salt && process.env.NODE_ENV === "production") {
    throw new Error("LOG_HASH_SALT es obligatoria en producción");
  }
  return createHash("sha256").update(`${salt}${userId}`).digest("hex").slice(0, 16);
}

function scrubPhone(match: string): string {
  const digits = match.replace(/\D/g, "").length;
  if (digits < 9 || digits > 15) return match;
  if (/^\d{4}-\d{2}-\d{2}$/.test(match)) return match;
  return "[phone]";
}

/** Elimina patrones típicos de PII/secretos de un texto libre. */
export function scrubText(input: string): string {
  return input
    .replace(/\b(set-)?cookie\s*:[^\n]*/gi, "Cookie: [redacted]")
    .replace(
      /\b([\w-]*(?:token|password|passwd|secret|key|cookie))=\S+/gi,
      "$1=[redacted]",
    )
    .replace(/\bKey \([^)]*\)=\([^)]*\)/g, "Key ([redacted])=([redacted])")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]")
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, "[jwt]")
    .replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, "$1 [redacted]")
    .replace(/\b(sk|shpat|shpss|shpca|key|kie)[-_][A-Za-z0-9_-]{8,}/gi, "[secret]")
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[ip]")
    .replace(/(?<![\w:])(?:[0-9a-f]{1,4}:){3,7}[0-9a-f]{1,4}(?![\w:])/gi, "[ip]")
    .replace(/(?<![\w:])(?:[0-9a-f]{1,4}:){1,6}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,5})?(?![\w:])/gi, "[ip]")
    .replace(/(?<![\w:])::(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,5})(?![\w:])/gi, "[ip]")
    .replace(/(?<![\w.])\+?\d[\d\s().-]{7,}\d(?![\w])/g, scrubPhone)
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[redacted]")
    .replace(
      /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{16,}\b/g,
      "[redacted]",
    )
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
    if (isSensitiveKey(k)) {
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
