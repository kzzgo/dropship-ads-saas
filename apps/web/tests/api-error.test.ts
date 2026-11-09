import { describe, expect, it } from "vitest";
import {
  API_ERRORS,
  apiError,
  apiErrorBody,
  isApiErrorCode,
  zodFields,
} from "@/lib/server/api-error";
import { createRequestLogger, hashUserId, scrubText } from "@/lib/server/log";

function capture() {
  const lines: string[] = [];
  return { lines, sink: (l: string) => lines.push(l) };
}

describe("API_ERRORS", () => {
  it("mapa estable: status y mensaje genérico por código", () => {
    expect(API_ERRORS.internal_error).toEqual({ status: 500, message: "Error interno" });
    expect(API_ERRORS.unauthorized.status).toBe(401);
    expect(API_ERRORS.validation_failed.status).toBe(400);
    expect(API_ERRORS.username_taken.status).toBe(409);
    expect(isApiErrorCode("internal_error")).toBe(true);
    expect(isApiErrorCode("toString")).toBe(false);
  });

  it("body público no incluye detalle", () => {
    expect(apiErrorBody("not_found", { requestId: "abc12345" })).toEqual({
      error: "No encontrado",
      code: "not_found",
      requestId: "abc12345",
    });
  });
});

describe("apiError", () => {
  it("al cliente: código + mensaje genérico; al log: detalle saneado", async () => {
    const { lines, sink } = capture();
    const log = createRequestLogger(undefined, "api/test", "user-uuid-1", sink);
    const res = apiError("internal_error", log, {
      cause: new Error("duplicate key for jane@example.com sk-ABCDEFGH12345678"),
    });
    const body = await res.json();
    expect(res.status).toBe(500);
    expect(body.code).toBe("internal_error");
    expect(body.error).toBe("Error interno");
    expect(JSON.stringify(body)).not.toMatch(/duplicate|jane|sk-/);

    const entry = JSON.parse(lines[0]);
    expect(entry.level).toBe("error");
    expect(entry.route).toBe("api/test");
    expect(entry.requestId).toBe(body.requestId);
    expect(entry.err.message).toContain("duplicate key");
    expect(lines[0]).not.toContain("jane@example.com");
    expect(lines[0]).not.toContain("sk-ABCDEFGH12345678");
    expect(lines[0]).not.toContain("user-uuid-1");
  });

  it("4xx se registra como warn sin err", () => {
    const { lines, sink } = capture();
    const log = createRequestLogger(undefined, "api/test", null, sink);
    const res = apiError("unauthorized", log);
    expect(res.status).toBe(401);
    expect(JSON.parse(lines[0]).level).toBe("warn");
  });
});

describe("logger", () => {
  it("hash del user id: estable, no plaintext", () => {
    const h = hashUserId("abc");
    expect(h).toMatch(/^[0-9a-f]{16}$/);
    expect(h).toBe(hashUserId("abc"));
    expect(hashUserId(null)).toBeNull();
  });

  it("redacta extras sensibles y descarta objetos", () => {
    const { lines, sink } = capture();
    const log = createRequestLogger(undefined, "r", null, sink);
    log.info("evt", { apiKey: "x", email: "a@b.co", count: 3, nested: { a: 1 } });
    const e = JSON.parse(lines[0]);
    expect(e.apiKey).toBe("[redacted]");
    expect(e.email).toBe("[redacted]");
    expect(e.count).toBe(3);
    expect(e.nested).toBeUndefined();
  });

  it("usa x-request-id válido, ignora inválido", () => {
    const ok = new Request("http://x", { headers: { "x-request-id": "req-12345678" } });
    expect(createRequestLogger(ok, "r").requestId).toBe("req-12345678");
    const bad = new Request("http://x", { headers: { "x-request-id": "a b\n" } });
    expect(createRequestLogger(bad, "r").requestId).not.toBe("a b\n");
  });

  it("scrubText elimina emails, JWT y Bearer", () => {
    const t = scrubText("x a@b.com Bearer abc.def eyJhbGciOi.eyJzdWIi.sig");
    expect(t).not.toMatch(/a@b\.com|abc\.def|eyJ/);
  });
});

describe("zodFields", () => {
  it("primer mensaje por ruta", () => {
    expect(
      zodFields({
        issues: [
          { path: ["a", 0], message: "m1" },
          { path: ["a", 0], message: "m2" },
          { path: [], message: "root" },
        ],
      }),
    ).toEqual({ "a.0": "m1", _: "root" });
  });
});
