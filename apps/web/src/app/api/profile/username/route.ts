import { NextResponse } from "next/server";
import { isUsernameAvailable } from "@/lib/data/profile";
import { usernameSchema } from "@/lib/profile/schema";
import { createClient } from "@/lib/supabase/server";
import { shouldUseMocks } from "@/lib/data/source";

export async function GET(request: Request) {
  const u = new URL(request.url).searchParams.get("u") ?? "";
  const parsed = usernameSchema.safeParse(u);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid username" }, { status: 400 });
  }
  if (!shouldUseMocks()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ available: await isUsernameAvailable(parsed.data) });
}
