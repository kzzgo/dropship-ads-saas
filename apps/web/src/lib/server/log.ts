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
  "cookies",
  "pwd",
  "pass",
  "jwt",
  "session",
  "signature",
  "hmac",
  "ip",
]);
/** `key`/`token` seguidos de estas palabras son metadatos, no secretos (keyId, key_version, tokenCount). */
const BENIGN_AFTER = new Set(["id", "version", "count", "type"]);
const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const UUID_ONLY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHOPIFY_GID = /^gid:\/\/shopify\/[A-Za-z]+\/[\w-]+(?:\?[\w=&.-]*)?$/;
const NUMERIC_ID = /^\d{1,20}$/;
/** Claves de identificador: `id`, `fooId`, `foo_id`, `foo-id`. */
const ID_KEY = /(?:^id$|[a-z0-9]Id$|[_-][iI][dD]$)/;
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
  const hit = words.some((w, i) => {
    if (!SENSITIVE_TOKENS.has(w)) return false;
    if ((w === "key" || w === "token") && BENIGN_AFTER.has(words[i + 1] ?? "")) return false;
    if (w === "key" && (words[i - 1] === "primary" || words[i - 1] === "foreign")) return false;
    return true;
  });
  if (hit) return true;
  if (words.some((w) => w === "userid" || w === "ownerid")) return true;
  return words.some((w, i) => (w === "user" || w === "owner") && words[i + 1] === "id");
}

let saltWarned = false;

/** Hash estable y no reversible del user id (sha256 truncado a 16 hex). */
export function hashUserId(userId: string | null | undefined): string | null {
  if (!userId) return null;
  const salt = process.env.LOG_HASH_SALT ?? "";
  if (!salt && process.env.NODE_ENV === "production") {
    // Nunca lanzar desde el logger: sin salt no se identifica al usuario (el arranque ya valida la variable).
    if (!saltWarned) {
      saltWarned = true;
      writeLog("warn", { event: "log_hash_salt_missing" });
    }
    return null;
  }
  return createHash("sha256").update(`${salt}${userId}`).digest("hex").slice(0, 16);
}

function scrubPhone(match: string): string {
  const digits = match.replace(/\D/g, "").length;
  if (digits < 9 || digits > 15) return match;
  // Tira larga sin separadores (epoch ms, gid de Shopify): no es un teléfono.
  if (/^\+?\d+$/.test(match) && digits > 12) return match;
  if (/^\d{4}-\d{2}-\d{2}$/.test(match)) return match;
  return "[phone]";
}

/** Pares `clave: valor`, `clave=valor` y `"clave":"valor"` (JSON stringificado); la clave se decide con isSensitiveKey. */
const KV_RE = /(["']?)([A-Za-z][\w-]*)(["']?\s*[:=]\s*)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^",&\s]+)/g;

function scrubKeyValues(input: string): string {
  return input.replace(KV_RE, (m, q1: string, key: string, mid: string, value: string) => {
    if (!isSensitiveKey(key)) return m;
    const quote = value[0] === '"' || value[0] === "'" ? value[0] : "";
    return `${q1}${key}${mid}${quote}[redacted]${quote}`;
  });
}

/** Elimina patrones típicos de PII/secretos de un texto libre. Los UUID se conservan. */
export function scrubText(input: string): string {
  const uuids: string[] = [];
  const protectedText = input.replace(UUID_RE, (u) => `\u0000${uuids.push(u) - 1}\u0000`);
  const out = protectedText
    .replace(/\b(set-)?cookie\s*:[^\n]*/gi, "Cookie: [redacted]")
    .replace(
      /\b(authorization|x-api-key|x-shopify-access-token)(["']?\s*[:=]\s*)(?:(?:Bearer|Token|Basic)\s+)?[^\s",&]+/gi,
      "$1$2[redacted]",
    )
    .replace(/\b(Bearer|Token)\s+[A-Za-z0-9._~+/=-]{8,}/g, "$1 [redacted]")
    .replace(/\bKey \(.*?\)=\(.*?\)/g, "Key ([redacted])=([redacted])");
  return scrubKeyValues(out)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]")
    .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, "[jwt]")
    .replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, "$1 [redacted]")
    .replace(/\b(sk|shpat|shpss|shpca|key|kie)[-_][A-Za-z0-9_-]{8,}/gi, "[secret]")
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[ip]")
    .replace(/(?<![\w:])(?:[0-9a-f]{1,4}:){3,7}[0-9a-f]{1,4}(?![\w:])/gi, "[ip]")
    .replace(/(?<![\w:])(?:[0-9a-f]{1,4}:){1,6}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,5})?(?![\w:])/gi, "[ip]")
    .replace(/(?<![\w:])::(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,5})(?![\w:])/gi, "[ip]")
    .replace(/(?<![\w./])\+?\d[\d\s().-]{7,}\d(?![\w])/g, scrubPhone)
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[redacted]")
    .replace(
      /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{16,}\b/g,
      "[redacted]",
    )
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => uuids[Number(i)] ?? "")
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
      // Solo en claves *Id/_id se conservan tal cual UUID, gid de Shopify y numéricos (^\d{1,20}$);
      // cualquier otro valor (y cualquier otra clave) pasa por scrubText.
      const keepAsIs =
        ID_KEY.test(k) && (UUID_ONLY.test(v) || SHOPIFY_GID.test(v) || NUMERIC_ID.test(v));
      out[k] = keepAsIs ? v : scrubText(v);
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
