import { NextResponse } from "next/server";
import { updateMyProfile } from "@/lib/data/profile";
import { profileUpdateSchema } from "@/lib/profile/schema";

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_";
      fields[key] ??= issue.message;
    }
    return NextResponse.json({ error: "Validation failed", fields }, { status: 400 });
  }

  const result = await updateMyProfile(parsed.data);
  if (result.ok) return NextResponse.json({ profile: result.profile });
  if (result.code === "unauthorized") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (result.code === "username_taken") {
    return NextResponse.json({ code: "username_taken" }, { status: 409 });
  }
  return NextResponse.json({ error: result.message ?? "Error" }, { status: 500 });
}
