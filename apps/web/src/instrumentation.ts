/** Se ejecuta una vez al arrancar el servidor: falla rápido si falta configuración obligatoria en producción. */
export function register() {
  if (process.env.NODE_ENV === "production" && !process.env.LOG_HASH_SALT) {
    throw new Error("LOG_HASH_SALT es obligatoria en producción");
  }
}
