import { encrypt, decrypt } from "@/lib/crypto";

/** Convierte bytea de PostgREST (\x hex o base64) a Buffer. */
export function byteaToBuffer(v: string | Uint8Array): Buffer {
  if (typeof v !== "string") return Buffer.from(v);
  return v.startsWith("\\x") ? Buffer.from(v.slice(2), "hex") : Buffer.from(v, "base64");
}
const toBytea = (b: Buffer) => `\\x${b.toString("hex")}`;

export function encryptTokenColumns(token: string) {
  const { ciphertext, iv, key_version } = encrypt(token);
  return { access_token_ciphertext: toBytea(ciphertext), access_token_iv: toBytea(iv), key_version };
}
export function decryptTokenColumns(row: {
  access_token_ciphertext: string | Uint8Array; access_token_iv: string | Uint8Array; key_version: number;
}): string {
  return decrypt(byteaToBuffer(row.access_token_ciphertext), byteaToBuffer(row.access_token_iv), row.key_version);
}
export const NULL_TOKEN_COLUMNS = { access_token_ciphertext: null, access_token_iv: null } as const;
