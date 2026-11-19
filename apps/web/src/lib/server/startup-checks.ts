/**
 * Validación de configuración obligatoria en producción (llamada desde instrumentation.register).
 * Es deliberadamente independiente de shouldUseMocks(): `next build` en CI usa
 * NODE_ENV=production + NEXT_PUBLIC_USE_MOCKS=true y no debe fallar; esto solo corre al arrancar el servidor.
 */
export function assertProductionEnv(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV !== "production") return;

  if (!env.LOG_HASH_SALT) {
    throw new Error("LOG_HASH_SALT es obligatoria en producción");
  }
  if (!env.KIE_WEBHOOK_SECRET) {
    throw new Error("KIE_WEBHOOK_SECRET es obligatoria en producción");
  }
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY son obligatorias en producción (si no, se servirían datos mock)",
    );
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY es obligatoria en producción");
  }
  if (!env.ENCRYPTION_KEY) {
    throw new Error("ENCRYPTION_KEY es obligatoria en producción");
  }
  if (env.NEXT_PUBLIC_USE_MOCKS === "true") {
    throw new Error("NEXT_PUBLIC_USE_MOCKS=true no está permitido en producción");
  }
}
