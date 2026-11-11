import { afterEach, describe, expect, it, vi } from "vitest";
import { register } from "@/instrumentation";
import { createRequestLogger, hashUserId, isSensitiveKey, scrubText } from "@/lib/server/log";

afterEach(() => vi.unstubAllEnvs());

describe("isSensitiveKey (límites de palabra)", () => {
  it.each([
    "key", "apiKey", "api_key", "x-api-key", "token", "accessToken", "secret",
    "password", "authorization", "cookie", "email", "phone", "ciphertext", "iv",
    "userId", "user_id", "user-id", "shop", "shopDomain",
    "cookies", "Cookie", "pwd", "pass", "jwt", "session", "signature", "hmac", "ip", "ownerId",
  ])("redacta %s", (k) => expect(isSensitiveKey(k)).toBe(true));

  it.each(["active", "monkeyCount", "count", "status", "generationId", "keyboard", "private", "identity", "primaryKey", "keyId", "key_version", "tokenCount"])(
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

describe("scrubText: JSON, clave: valor, cabeceras, ids", () => {
  it("redacta JSON stringificado", () => {
    const out = scrubText(JSON.stringify({ token: "abc123def", password: "hunter2", status: 502 }));
    expect(out).not.toMatch(/abc123def|hunter2/);
    expect(out).toContain('"status":502');
  });

  it.each(["token: abc123def", "pass=hunter2x", "pwd=hunter2x", "access_token: abc123def"])("redacta %s", (kv) => {
    const out = scrubText(`fallo ${kv} fin`);
    expect(out).not.toMatch(/abc123def|hunter2x/);
    expect(out).toContain("[redacted]");
    expect(out).toContain("fin");
  });

  it("no redacta claves no sensibles ni palabras que contienen key", () => {
    expect(scrubText("monkey=banana status: 502 keyId=k_1")).toBe("monkey=banana status: 502 keyId=k_1");
  });

  it.each([
    "Authorization: Bearer abcdefgh12345678",
    "authorization: Token abcdefgh12345678",
    "x-api-key: abcdefgh12345678",
    "X-Shopify-Access-Token: abcdefgh12345678",
  ])("redacta cabecera %s", (h) => {
    const out = scrubText(`req ${h} fin`);
    expect(out).not.toContain("abcdefgh12345678");
    expect(out).toContain("[redacted]");
  });

  it("Key (..)=(..) no greedy conserva el resto", () => {
    const out = scrubText("Key (a)=(b) dup. luego Key (c)=(d) fin");
    expect(out).toBe("Key ([redacted])=([redacted]) dup. luego Key ([redacted])=([redacted]) fin");
  });

  it("conserva UUID, ids y números largos sin separadores", () => {
    const u = "123e4567-e89b-12d3-a456-426614174000";
    expect(scrubText(`gen ${u} ok`)).toBe(`gen ${u} ok`);
    expect(scrubText("ts 1731110400000 ok")).toBe("ts 1731110400000 ok");
    expect(scrubText("gid://shopify/Order/1234567890123 ok")).toBe("gid://shopify/Order/1234567890123 ok");
  });

  it("extras: claves *Id y UUID no se escanean; userId sigue redactado", () => {
    const u = "123e4567-e89b-12d3-a456-426614174000";
    const lines: string[] = [];
    const log = createRequestLogger(undefined, "r", null, (l) => lines.push(l));
    log.info("e", { generationId: u, orderId: "gid://shopify/Order/1234567890", note: u, userId: u, detail: "token=zzz99999" });
    const e = JSON.parse(lines[0]);
    expect(e.generationId).toBe(u);
    expect(e.orderId).toBe("gid://shopify/Order/1234567890");
    expect(e.note).toBe(u);
    expect(e.userId).toBe("[redacted]");
    expect(e.detail).not.toContain("zzz99999");
  });
});

describe("edge cases: claves *Id y JSON con comillas escapadas", () => {
  it("claves *Id: solo UUID y gid de Shopify se conservan; el resto se scrubea", () => {
    const u = "123e4567-e89b-12d3-a456-426614174000";
    const lines: string[] = [];
    const log = createRequestLogger(undefined, "r", null, (l) => lines.push(l));
    log.info("e", {
      paymentId: "sk_live_abcdef1234567890XYZ",
      chargeId: "abc123def456ghi789jkl",
      generationId: u,
      orderId: "gid://shopify/Order/1234567890",
    });
    const e = JSON.parse(lines[0]);
    expect(e.paymentId).not.toContain("sk_live");
    expect(e.chargeId).toBe("[redacted]");
    expect(e.generationId).toBe(u);
    expect(e.orderId).toBe("gid://shopify/Order/1234567890");
  });

  it("claves *Id: numérico ^\\d{1,20}$ se conserva (aunque tenga 9-12 dígitos); opaco job_… se redacta", () => {
    const lines: string[] = [];
    const log = createRequestLogger(undefined, "r", null, (l) => lines.push(l));
    log.info("e", { shopifyOrderId: "450789469", jobId: "job_a1b2c3d4e5f6g7h8i9", note: "450789469" });
    const e = JSON.parse(lines[0]);
    expect(e.shopifyOrderId).toBe("450789469");
    expect(e.jobId).toBe("[redacted]");
    expect(e.note).toBe("[phone]"); // fuera de claves *Id sigue el scrub normal
  });

  it("scrubText redacta el valor JSON completo con comillas escapadas", () => {
    const out = scrubText('{"password":"a\\"b c","ok":1}');
    expect(out).not.toContain("a\\");
    expect(out).not.toContain("b c");
    expect(out).toContain('"password":"[redacted]"');
    expect(out).toContain('"ok":1');
  });
});

describe("LOG_HASH_SALT", () => {
  it("sin salt en producción el logger no lanza: user null + warn", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("LOG_HASH_SALT", "");
    const warn = vi.spyOn(console, "log").mockImplementation(() => {});
    expect(() => hashUserId("u1")).not.toThrow();
    expect(hashUserId("u1")).toBeNull();
    expect(hashUserId(null)).toBeNull();
    const lines: string[] = [];
    const log = createRequestLogger(undefined, "r", "u1", (l) => lines.push(l));
    log.info("e");
    expect(JSON.parse(lines[0]).user).toBeNull();
    expect(warn.mock.calls.flat().join("\n")).toContain("log_hash_salt_missing");
    warn.mockRestore();
  });

  it("instrumentation: error al arrancar sin salt solo en producción", () => {
    vi.stubEnv("KIE_WEBHOOK_SECRET", "k");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "srv");
    vi.stubEnv("ENCRYPTION_KEY", "enc");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
    vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "false");
    vi.stubEnv("LOG_HASH_SALT", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(() => register()).toThrow(/LOG_HASH_SALT/);
    vi.stubEnv("NODE_ENV", "development");
    expect(() => register()).not.toThrow();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("LOG_HASH_SALT", "pepper");
    expect(() => register()).not.toThrow();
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
