import { assertProductionEnv } from "@/lib/server/startup-checks";

/** Se ejecuta una vez al arrancar el servidor: falla rápido si falta configuración obligatoria en producción. */
export function register() {
  assertProductionEnv();
}
