import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/password-login";
import { parseSignupPlan } from "@/lib/signup-plan";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Conserva ?plan= (p. ej. waitlist) en los metadatos del usuario; no bloquea el login.
      const plan = parseSignupPlan(searchParams.get("plan"));
      if (plan) {
        await supabase.auth.updateUser({ data: { signup_plan: plan } }).catch(() => null);
      }
      const target = new URL(safeNextPath(next), origin);
      return NextResponse.redirect(target.origin === origin ? target.toString() : `${origin}/`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
