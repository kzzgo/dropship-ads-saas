import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listUserProviderKeys } from "@/lib/user-keys";

/** POST — marks onboarding done. Requires both claude and kie keys saved. */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const providers = (await listUserProviderKeys(user.id)).map((k) => k.provider);
    if (!providers.includes("claude") || !providers.includes("kie")) {
      return NextResponse.json(
        { error: "missing_keys", message: "Claude y kie.ai son obligatorias." },
        { status: 400 },
      );
    }
    const { error: uErr } = await supabase
      .from("profiles")
      .update({ onboarded_at: new Date().toISOString() })
      .eq("id", user.id);
    if (uErr) throw new Error(uErr.message);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to complete onboarding";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
