import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * App-level AES-256-GCM helpers.
 * ENCRYPTION_KEY: base64-encoded 32-byte key (v1).
 * Optional ENCRYPTION_KEY_V{n}: additional base64 32-byte keys for rotation.
 *
 * Wire format (also for Python workers):
 * - iv: 12 random bytes (AES-GCM nonce)
 * - ciphertext: encrypt(UTF-8 plaintext) || 16-byte auth tag  (Node concat)
 * - key_version: int selecting which env key decrypts
 *
 * Python equivalent:
 *   key = base64.b64decode(os.environ[f"ENCRYPTION_KEY_V{version}"] or ENCRYPTION_KEY)
 *   nonce, tag, body = iv, ciphertext[-16:], ciphertext[:-16]
 *   AESGCM(key).decrypt(nonce, body + tag, None)
 */

export type EncryptedPayload = {
  ciphertext: Buffer;
  iv: Buffer;
  key_version: number;
};

const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;

function parseKey(raw: string, label: string): Buffer {
  const key = Buffer.from(raw, "base64");
  if (key.length !== KEY_LENGTH) {
    throw new Error(`${label} must be 32 bytes base64-encoded (got ${key.length})`);
  }
  return key;
}

function currentKeyVersion(): number {
  const fromEnv = process.env.ENCRYPTION_KEY_VERSION;
  if (fromEnv) {
    const n = Number(fromEnv);
    if (!Number.isInteger(n) || n < 1) {
      throw new Error("ENCRYPTION_KEY_VERSION must be a positive integer");
    }
    return n;
  }
  return 1;
}

function keyForVersion(version: number): Buffer {
  if (version === 1) {
    const raw = process.env.ENCRYPTION_KEY;
    if (!raw) throw new Error("ENCRYPTION_KEY is not set");
    return parseKey(raw, "ENCRYPTION_KEY");
  }
  const labeled = process.env[`ENCRYPTION_KEY_V${version}`];
  if (labeled) return parseKey(labeled, `ENCRYPTION_KEY_V${version}`);
  // Fallback: v1 stored as ENCRYPTION_KEY
  if (version === currentKeyVersion()) {
    const raw = process.env.ENCRYPTION_KEY;
    if (!raw) throw new Error(`Missing encryption key for version ${version}`);
    return parseKey(raw, "ENCRYPTION_KEY");
  }
  throw new Error(`No encryption key configured for key_version=${version}`);
}

/** Encrypt a UTF-8 string. Returns ciphertext (body||tag), iv, and key_version. */
export function encrypt(plaintext: string): EncryptedPayload {
  const key_version = currentKeyVersion();
  const key = keyForVersion(key_version);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return {
    ciphertext: Buffer.concat([encrypted, tag]),
    iv,
    key_version,
  };
}

/** Decrypt using the row's key_version. ciphertext = body||tag. */
export function decrypt(
  ciphertext: Buffer,
  iv: Buffer,
  key_version: number,
): string {
  if (iv.length !== IV_LENGTH) {
    throw new Error(`iv must be ${IV_LENGTH} bytes`);
  }
  if (ciphertext.length <= AUTH_TAG_LENGTH) {
    throw new Error("ciphertext too short");
  }
  const key = keyForVersion(key_version);
  const tag = ciphertext.subarray(ciphertext.length - AUTH_TAG_LENGTH);
  const body = ciphertext.subarray(0, ciphertext.length - AUTH_TAG_LENGTH);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString(
    "utf8",
  );
}

export function last4(secret: string): string {
  const trimmed = secret.trim();
  if (trimmed.length <= 4) return trimmed;
  return trimmed.slice(-4);
}
