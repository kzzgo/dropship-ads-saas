import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { avatarPublicUrl, getMyProfile } from "@/lib/data/profile";

export type AccountSummary = {
  name: string;
  email: string;
  avatarUrl: string | null;
  plan: "free" | "starter" | "pro";
  usage: { searchesToday: number; searchesLimit: number };
};

const FALLBACK = { name: "Demo", email: "demo@example.com" };

/**
 * Perfil de la sesión (solo lectura) + plan/uso mock.
 * INTEGRATION(supabase-auth + usage_counters): perfil + plan_limits
 */
export const getAccountSummary = cache(async (): Promise<AccountSummary> => {
  let name = FALLBACK.name;
  let email = FALLBACK.email;
  let avatarUrl: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (user?.email) {
      email = user.email;
      const meta = user.user_metadata as { full_name?: string; name?: string } | null;
      name = meta?.full_name ?? meta?.name ?? user.email.split("@")[0];
    }
  } catch {
    // Sin sesión o sin env de Supabase: se queda el fallback.
  }
  try {
    const profile = await getMyProfile();
    avatarUrl = avatarPublicUrl(profile?.avatar_path);
  } catch {
    // Sin perfil: iniciales.
  }
  return {
    name,
    email,
    avatarUrl,
    // INTEGRATION(usage_counters/plan_limits): free = 20 búsquedas/día
    plan: "free",
    usage: { searchesToday: 12, searchesLimit: 20 },
  };
});
