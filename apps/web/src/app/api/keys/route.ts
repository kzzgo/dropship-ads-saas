import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  deleteUserProviderKey,
  isProvider,
  listUserProviderKeys,
  upsertUserProviderKey,
  type Provider,
} from "@/lib/user-keys";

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
export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    const message = e instanceof Error ? e.message : "Failed to list keys";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** PUT — body: { provider, apiKey }. Encrypts server-side; returns last4 only. */
export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { provider?: string; apiKey?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const provider = body.provider;
  const apiKey = body.apiKey;
  if (!provider || !isProvider(provider)) {
    return NextResponse.json(
      { error: "provider must be 'claude' or 'kie'" },
      { status: 400 },
    );
  }
  if (!apiKey || typeof apiKey !== "string") {
    return NextResponse.json({ error: "apiKey is required" }, { status: 400 });
  }

  try {
    const { last4 } = await upsertUserProviderKey(
      user.id,
      provider as Provider,
      apiKey,
    );
    return NextResponse.json({ provider, last4 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to save key";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** DELETE — ?provider=claude|kie */
export async function DELETE(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const provider = new URL(request.url).searchParams.get("provider");
  if (!provider || !isProvider(provider)) {
    return NextResponse.json(
      { error: "provider must be 'claude' or 'kie'" },
      { status: 400 },
    );
  }

  try {
    await deleteUserProviderKey(user.id, provider);
    return NextResponse.json({ ok: true, provider });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to delete key";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
