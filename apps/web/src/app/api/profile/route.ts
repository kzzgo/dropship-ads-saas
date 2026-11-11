import { NextResponse } from "next/server";
import { updateMyProfile } from "@/lib/data/profile";
import { profileUpdateSchema } from "@/lib/profile/schema";
import { apiError, zodFields } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";

export async function PATCH(request: Request) {
  const log = createRequestLogger(request, "api/profile:PATCH");
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("invalid_json", log);
  }
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("validation_failed", log, { fields: zodFields(parsed.error) });
  }

  const result = await updateMyProfile(parsed.data);
  if (result.ok) return NextResponse.json({ profile: result.profile });
  if (result.code === "unauthorized") {
    return apiError("unauthorized", log);
  }
  if (result.code === "username_taken") {
    return apiError("username_taken", log);
  }
  return apiError("internal_error", log, { cause: result.message });
}
