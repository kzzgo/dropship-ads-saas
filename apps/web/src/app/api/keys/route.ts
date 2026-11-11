import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  deleteUserProviderKey,
  listUserProviderKeys,
  upsertUserProviderKey,
} from "@/lib/user-keys";
import { apiError, zodFields } from "@/lib/server/api-error";
import { createRequestLogger } from "@/lib/server/log";
import { keyDeleteSchema, keyPutSchema } from "@/lib/server/schemas";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;
  return user;
}

/** GET — list provider + last4 only (never plaintext). */
export async function GET(request: Request) {
  const log = createRequestLogger(request, "api/keys:GET");
  const user = await requireUser();
  if (!user) return apiError("unauthorized", log);
  log.setUser(user.id);

  try {
    const keys = await listUserProviderKeys(user.id);
    return NextResponse.json({
      keys: keys.map(({ provider, last4, key_version, updated_at }) => ({
        provider,
        last4,
        key_version,
        updated_at,
      })),
    });
  } catch (e) {
    return apiError("internal_error", log, { cause: e });
  }
}

/** PUT — body: { provider, apiKey }. Encrypts server-side; returns last4 only. */
export async function PUT(request: Request) {
  const log = createRequestLogger(request, "api/keys:PUT");
  const user = await requireUser();
  if (!user) return apiError("unauthorized", log);
  log.setUser(user.id);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("invalid_json", log);
  }

  const parsed = keyPutSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("validation_failed", log, { fields: zodFields(parsed.error) });
  }
  const { provider, apiKey } = parsed.data;

  try {
    const { last4 } = await upsertUserProviderKey(user.id, provider, apiKey);
    return NextResponse.json({ provider, last4 });
  } catch (e) {
    return apiError("internal_error", log, { cause: e });
  }
}

/** DELETE — ?provider=claude|kie */
export async function DELETE(request: Request) {
  const log = createRequestLogger(request, "api/keys:DELETE");
  const user = await requireUser();
  if (!user) return apiError("unauthorized", log);
  log.setUser(user.id);

  const parsed = keyDeleteSchema.safeParse({
    provider: new URL(request.url).searchParams.get("provider"),
  });
  if (!parsed.success) {
    return apiError("validation_failed", log, { fields: zodFields(parsed.error) });
  }

  try {
    await deleteUserProviderKey(user.id, parsed.data.provider);
    return NextResponse.json({ ok: true, provider: parsed.data.provider });
  } catch (e) {
    return apiError("internal_error", log, { cause: e });
  }
}
