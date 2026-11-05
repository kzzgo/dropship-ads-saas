import { createClient } from "@/lib/supabase/server";

/**
 * Usuario autenticado vía sesión Supabase en cookies (@supabase/ssr).
 * El middleware (lib/supabase/middleware) refresca la sesión; aquí solo leemos.
 */
export async function getUserIdFromRequest(
  _req?: unknown,
): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}
