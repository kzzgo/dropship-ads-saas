import { NextResponse } from "next/server";
import type { RequestLogger } from "./log";

/**
 * Mapa estable de códigos de error de la API. El cliente solo recibe
 * `code` + mensaje genérico (+ requestId para soporte); el detalle va al log.
 */
export const API_ERRORS = {
  unauthorized: { status: 401, message: "No autenticado" },
  invalid_json: { status: 400, message: "JSON inválido" },
  validation_failed: { status: 400, message: "Datos inválidos" },
  invalid_shop: { status: 400, message: "shop inválido" },
  missing_keys: { status: 400, message: "Faltan las API keys" },
  not_found: { status: 404, message: "No encontrado" },
  store_unavailable: { status: 409, message: "App desinstalada o sin token" },
  shopify_reauth_required: { status: 409, message: "Hay que volver a autorizar la tienda" },
  username_taken: { status: 409, message: "Nombre de usuario no disponible" },
  payload_too_large: { status: 413, message: "Cuerpo demasiado grande" },
  rate_limited: { status: 429, message: "Demasiadas peticiones" },
  internal_error: { status: 500, message: "Error interno" },
  provider_error: { status: 502, message: "El proveedor externo no responde" },
} as const;

export type ApiErrorCode = keyof typeof API_ERRORS;

export function isApiErrorCode(code: string): code is ApiErrorCode {
  return Object.prototype.hasOwnProperty.call(API_ERRORS, code);
}

export type ApiErrorBody = {
  error: string;
  code: ApiErrorCode;
  requestId?: string;
  fields?: Record<string, string>;
};

/** Construye el cuerpo público (sin detalle interno). */
export function apiErrorBody(
  code: ApiErrorCode,
  opts: { requestId?: string; fields?: Record<string, string> } = {},
): ApiErrorBody {
  return {
    error: API_ERRORS[code].message,
    code,
    ...(opts.requestId ? { requestId: opts.requestId } : {}),
    ...(opts.fields ? { fields: opts.fields } : {}),
  };
}

/**
 * Responde con un error estable. `cause` (error crudo) solo se registra en el log,
 * nunca se envía al cliente.
 */
export function apiError(
  code: ApiErrorCode,
  log: RequestLogger,
  opts: { cause?: unknown; fields?: Record<string, string> } = {},
) {
  const { status } = API_ERRORS[code];
  if (status >= 500) {
    log.error("api_error", opts.cause, { code, status });
  } else {
    log.warn("api_error", { code, status });
  }
  return NextResponse.json(
    apiErrorBody(code, { requestId: log.requestId, fields: opts.fields }),
    { status },
  );
}

/** Convierte issues de zod en { campo: mensaje }. */
export function zodFields(error: {
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>;
}): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "_";
    fields[key] ??= issue.message;
  }
  return fields;
}
