import { describe, expect, it, beforeAll } from "vitest";
import { randomBytes } from "node:crypto";
import { encrypt, decrypt } from "@/lib/crypto";

describe("crypto AES-256-GCM (Backend Engineer util)", () => {
  beforeAll(() => {
    process.env.ENCRYPTION_KEY = randomBytes(32).toString("base64");
    process.env.ENCRYPTION_KEY_VERSION = "1";
  });

  it("roundtrip plaintext con ciphertext||tag, iv y key_version", () => {
    const token = "shpat_example_offline_token_123";
    const payload = encrypt(token);
    expect(payload.key_version).toBe(1);
    expect(payload.iv).toHaveLength(12);
    expect(payload.ciphertext.length).toBeGreaterThan(16);
    expect(decrypt(payload.ciphertext, payload.iv, payload.key_version)).toBe(
      token,
    );
  });

  it("produce IVs distintos", () => {
    const a = encrypt("same");
    const b = encrypt("same");
    expect(Buffer.compare(a.iv, b.iv)).not.toBe(0);
    expect(decrypt(a.ciphertext, a.iv, a.key_version)).toBe("same");
    expect(decrypt(b.ciphertext, b.iv, b.key_version)).toBe("same");
  });

  it("falla con tag manipulado", () => {
    const { ciphertext, iv, key_version } = encrypt("secret");
    const tampered = Buffer.from(ciphertext);
    tampered[tampered.length - 1] ^= 0xff;
    expect(() => decrypt(tampered, iv, key_version)).toThrow();
  });

  it("exige clave de 32 bytes", () => {
    const prev = process.env.ENCRYPTION_KEY;
    process.env.ENCRYPTION_KEY = Buffer.from("corta").toString("base64");
    expect(() => encrypt("x")).toThrow(/32 bytes/);
    process.env.ENCRYPTION_KEY = prev;
  });
});
