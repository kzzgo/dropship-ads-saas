/** Login con contraseña: solo en desarrollo o si se habilita explícitamente (staging). */
export function isPasswordLoginEnabled(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  flag: string | undefined = process.env.NEXT_PUBLIC_ENABLE_PASSWORD_LOGIN,
): boolean {
  return nodeEnv !== "production" || flag === "true";
}

/** Destino tras login: solo rutas internas; por defecto /ads. */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/ads";
  return next;
}
