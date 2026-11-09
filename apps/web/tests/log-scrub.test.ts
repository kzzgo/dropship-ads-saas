import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequestLogger, hashUserId, isSensitiveKey, scrubText } from "@/lib/server/log";

afterEach(() => vi.unstubAllEnvs());

describe("isSensitiveKey (límites de palabra)", () => {
  it.each([
    "key", "apiKey", "api_key", "x-api-key", "token", "accessToken", "secret",
    "password", "authorization", "cookie", "email", "phone", "ciphertext", "iv",
    "userId", "user_id", "user-id", "shop", "shopDomain",
  ])("redacta %s", (k) => expect(isSensitiveKey(k)).toBe(true));

  it.each(["active", "monkeyCount", "count", "status", "generationId", "keyboard", "private", "identity"])(
    "no redacta %s",
    (k) => expect(isSensitiveKey(k)).toBe(false),
  );

  it("el logger conserva active/monkeyCount y redacta user_id/shop", () => {
    const lines: string[] = [];
    const log = createRequestLogger(undefined, "r", null, (l) => lines.push(l));
    log.info("e", { active: true, monkeyCount: 2, user_id: "u1", shop: "a.myshopify.com", iv: "x" });
    const e = JSON.parse(lines[0]);
    expect(e.active).toBe(true);
    expect(e.monkeyCount).toBe(2);
    expect(e.user_id).toBe("[redacted]");
    expect(e.shop).toBe("[redacted]");
    expect(e.iv).toBe("[redacted]");
  });
});

describe("scrubText", () => {
  it.each([
    ["token=abc123def", "abc123def"],
    ["password=hunter2", "hunter2"],
    ["secret=s3cr3t", "s3cr3t"],
    ["key=zzz999", "zzz999"],
    ["cookie=sess123", "sess123"],
    ["api_key=ABC123xyz", "ABC123xyz"],
  ])("redacta %s", (input, leaked) => {
    const out = scrubText(`fallo ${input} fin`);
    expect(out).not.toContain(leaked);
    expect(out).toContain("[redacted]");
  });

  it("redacta cabeceras Cookie", () => {
    const out = scrubText("req Cookie: sb-access=abc; other=def\nsiguiente");
    expect(out).not.toMatch(/sb-access|other=def/);
    expect(out).toContain("siguiente");
  });

  it("redacta valores de Key (...)=(...) de Postgres", () => {
    const out = scrubText("duplicate key value violates unique constraint. Key (email)=(jane@x.com) already exists.");
    expect(out).not.toMatch(/jane|\(email\)/);
    expect(out).toContain("already exists");
  });

  it("redacta teléfonos", () => {
    for (const p of ["+34 612 345 678", "612345678", "(415) 555-2671", "+1-415-555-2671"]) {
      const out = scrubText(`llamar ${p} ya`);
      expect(out).toContain("[phone]");
      expect(out).not.toMatch(/555|612/);
    }
  });

  it("no toca fechas ni números cortos", () => {
    expect(scrubText("2026-11-09 status 502 count 12345")).toBe("2026-11-09 status 502 count 12345");
  });

  it("redacta IPv4 e IPv6", () => {
    expect(scrubText("from 192.168.1.20 x")).toBe("from [ip] x");
    expect(scrubText("from 2001:db8:85a3:0:0:8a2e:370:7334 x")).toBe("from [ip] x");
    expect(scrubText("from 2001:db8::1 x")).toBe("from [ip] x");
    expect(scrubText("from ::1 x")).toBe("from [ip] x");
    expect(scrubText("a las 10:20:30 ok")).toBe("a las 10:20:30 ok");
  });

  it("redacta keys de kie cortas (prefijo o mezcla letras+dígitos)", () => {
    expect(scrubText("bad kie_abcd1234 end")).not.toContain("abcd1234");
    expect(scrubText("bad a1b2c3d4e5f6a7b8 end")).not.toContain("a1b2c3d4e5f6a7b8");
  });

  it("no redacta palabras largas sin dígitos", () => {
    expect(scrubText("launchGenerationFromKie failed")).toBe("launchGenerationFromKie failed");
  });
});

describe("LOG_HASH_SALT", () => {
  it("obligatoria en producción", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("LOG_HASH_SALT", "");
    expect(() => hashUserId("u1")).toThrow(/LOG_HASH_SALT/);
    expect(hashUserId(null)).toBeNull();
  });

  it("con salt en producción hashea; sin salt fuera de producción también", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("LOG_HASH_SALT", "pepper");
    const a = hashUserId("u1");
    expect(a).toMatch(/^[0-9a-f]{16}$/);
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("LOG_HASH_SALT", "");
    expect(hashUserId("u1")).not.toBe(a);
  });
});
