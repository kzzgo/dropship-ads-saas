import "server-only";

import { encrypt, decrypt, last4 as takeLast4 } from "@/lib/crypto";
import { createServiceClient } from "@/lib/supabase/server";

export type Provider = "claude" | "kie";

const PROVIDERS: Provider[] = ["claude", "kie"];

export function isProvider(value: string): value is Provider {
  return (PROVIDERS as string[]).includes(value);
}

type KeyRow = {
  provider: Provider;
  ciphertext: string | ArrayBuffer | Uint8Array;
  iv: string | ArrayBuffer | Uint8Array;
  key_version: number;
  last4: string;
  updated_at: string;
};

function toBuffer(value: string | ArrayBuffer | Uint8Array): Buffer {
  if (typeof value === "string") {
    // PostgREST may return bytea as hex (\x...) or base64 depending on config.
    if (value.startsWith("\\x")) {
      return Buffer.from(value.slice(2), "hex");
    }
    return Buffer.from(value, "base64");
  }
  return Buffer.from(value instanceof ArrayBuffer ? new Uint8Array(value) : value);
}

/** Decrypt and return plaintext API key. Server-only — do not send to client. */
export async function getUserProviderKey(
  userId: string,
  provider: Provider,
): Promise<string | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("user_api_keys")
    .select("ciphertext, iv, key_version")
    .eq("user_id", userId)
    .eq("provider", provider)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return decrypt(
    toBuffer(data.ciphertext as KeyRow["ciphertext"]),
    toBuffer(data.iv as KeyRow["iv"]),
    data.key_version as number,
  );
}

export async function upsertUserProviderKey(
  userId: string,
  provider: Provider,
  apiKey: string,
): Promise<{ last4: string }> {
  const trimmed = apiKey.trim();
  if (!trimmed) throw new Error("apiKey is empty");

  const { ciphertext, iv, key_version } = encrypt(trimmed);
  const last4 = takeLast4(trimmed);
  const supabase = createServiceClient();

  const { error } = await supabase.from("user_api_keys").upsert(
    {
      user_id: userId,
      provider,
      ciphertext: `\\x${ciphertext.toString("hex")}`,
      iv: `\\x${iv.toString("hex")}`,
      key_version,
      last4,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,provider" },
  );

  if (error) throw new Error(error.message);
  return { last4 };
}

export async function deleteUserProviderKey(
  userId: string,
  provider: Provider,
): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("user_api_keys")
    .delete()
    .eq("user_id", userId)
    .eq("provider", provider);

  if (error) throw new Error(error.message);
}

export async function listUserProviderKeys(
  userId: string,
): Promise<
  { provider: Provider; last4: string; key_version: number; updated_at: string }[]
> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("user_api_keys")
    .select("provider, last4, key_version, updated_at")
    .eq("user_id", userId)
    .order("provider");

  if (error) throw new Error(error.message);
  return (data ?? []) as {
    provider: Provider;
    last4: string;
    key_version: number;
    updated_at: string;
  }[];
}
