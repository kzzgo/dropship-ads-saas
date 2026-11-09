import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiError, zodFields } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";
import { onboardingCompleteSchema } from "@/lib/server/schemas";

/** POST — marks onboarding done. Las keys son opcionales. Body opcional: {} . */
export async function POST(request?: Request) {
  const log = createRequestLogger(request, "api/onboarding/complete:POST");
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return apiError("unauthorized", log);
  log.setUser(user.id);

  // Body opcional: vacío o {} válido; cualquier otra cosa se rechaza.
  const text = request ? await request.text() : "";
  let body: unknown = undefined;
  if (text.trim()) {
    try {
      body = JSON.parse(text);
    } catch {
      return apiError("invalid_json", log);
    }
  }
  const parsed = onboardingCompleteSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("validation_failed", log, { fields: zodFields(parsed.error) });
  }

  const { error: uErr } = await supabase
    .from("profiles")
    .update({ onboarded_at: new Date().toISOString() })
    .eq("id", user.id);
  if (uErr) return apiError("internal_error", log, { cause: uErr });
  return NextResponse.json({ ok: true });
}
