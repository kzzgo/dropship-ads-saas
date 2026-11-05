import { encrypt, decrypt } from "@/lib/crypto";

/** Convierte bytea de PostgREST (hex \\x… o base64 / ArrayBuffer) a Buffer. */
export function toBuffer(value: string | ArrayBuffer | Uint8Array): Buffer {
  if (typeof value === "string") {
    if (value.startsWith("\\x")) {
      return Buffer.from(value.slice(2), "hex");
    }
    return Buffer.from(value, "base64");
  }
  return Buffer.from(value instanceof ArrayBuffer ? new Uint8Array(value) : value);
}

export function encryptAccessToken(token: string): {
  access_token_ciphertext: string;
  access_token_iv: string;
  key_version: number;
} {
  const { ciphertext, iv, key_version } = encrypt(token);
  return {
    access_token_ciphertext: `\\x${ciphertext.toString("hex")}`,
    access_token_iv: `\\x${iv.toString("hex")}`,
    key_version,
  };
}

export function decryptAccessToken(row: {
  access_token_ciphertext: string | ArrayBuffer | Uint8Array;
  access_token_iv: string | ArrayBuffer | Uint8Array;
  key_version: number;
}): string {
  return decrypt(
    toBuffer(row.access_token_ciphertext),
    toBuffer(row.access_token_iv),
    row.key_version,
  );
}
