/**
 * Códigos de error de generaciones (`generations.error`) y su texto en español.
 * Sin dependencias de servidor: lo usan tanto el backend como el cliente.
 */

export const GENERATION_ERROR_MESSAGES: Record<string, string> = {
  launch_failed: "No se pudo lanzar la generación. Inténtalo de nuevo.",
  invalid_claude_key: "Tu API key de Claude no es válida. Revísala en Ajustes → API keys.",
  invalid_kie_key: "Tu API key de kie.ai no es válida. Revísala en Ajustes → API keys.",
  missing_keys: "Faltan tus API keys. Añádelas en Ajustes → API keys.",
  validation_failed: "Los datos de la generación no son válidos.",
  provider_failed: "El proveedor de IA no pudo completar la generación.",
  unsupported_media_type: "El archivo generado no tiene un tipo de medio compatible.",
  sync_failed: "No se pudo actualizar el estado de la generación.",
  not_found: "No se encontró el recurso.",
  unauthorized: "Tu sesión ha caducado. Vuelve a iniciar sesión.",
  rate_limited: "Demasiadas peticiones. Espera un momento.",
  invalid_json: "La petición no es válida.",
  internal_error: "Error interno. Inténtalo de nuevo.",
};

const FALLBACK = "La generación ha fallado";

/** Texto en español para un código (o mensaje legado/libre del proveedor → genérico). */
export function generationErrorMessage(code: string | null | undefined): string {
  if (!code) return FALLBACK;
  return Object.prototype.hasOwnProperty.call(GENERATION_ERROR_MESSAGES, code)
    ? GENERATION_ERROR_MESSAGES[code]
    : FALLBACK;
}

/** Error de un proveedor externo con status tipado (HTTP o code del envelope de kie). */
export class ProviderError extends Error {
  constructor(
    readonly provider: "claude" | "kie",
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

/**
 * Código específico a guardar cuando falla el lanzamiento. Solo con señal clara
 * (ProviderError con status 401/403); el resto → launch_failed.
 */
export function launchFailureCode(err: unknown): string {
  if (err instanceof ProviderError && (err.status === 401 || err.status === 403)) {
    return err.provider === "claude" ? "invalid_claude_key" : "invalid_kie_key";
  }
  return "launch_failed";
}
