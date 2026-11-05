import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyOAuthHmac, verifyWebhookHmac } from "@/lib/shopify/hmac";

const SECRET = "shpss_test_secret_for_hmac";

describe("verifyOAuthHmac", () => {
  it("acepta un query firmado correctamente", () => {
    const base: Record<string, string> = {
      code: "abc123",
      shop: "demo.myshopify.com",
      state: "nonce.user-1",
      timestamp: "1699999999",
    };
    const message = Object.keys(base)
      .sort()
      .map((k) => `${k}=${base[k]}`)
      .join("&");
    const hmac = createHmac("sha256", SECRET).update(message).digest("hex");
    expect(verifyOAuthHmac({ ...base, hmac }, SECRET)).toBe(true);
  });

  it("rechaza HMAC manipulado (timing-safe)", () => {
    const base: Record<string, string> = {
      code: "abc123",
      shop: "demo.myshopify.com",
      state: "x",
      timestamp: "1",
    };
    const message = Object.keys(base)
      .sort()
      .map((k) => `${k}=${base[k]}`)
      .join("&");
    const hmac = createHmac("sha256", SECRET).update(message).digest("hex");
    const bad = hmac.replace(/.$/, hmac.endsWith("a") ? "b" : "a");
    expect(verifyOAuthHmac({ ...base, hmac: bad }, SECRET)).toBe(false);
  });

  it("rechaza si falta hmac", () => {
    expect(verifyOAuthHmac({ shop: "demo.myshopify.com" }, SECRET)).toBe(false);
  });
});

describe("verifyWebhookHmac", () => {
  it("acepta body firmado en base64", () => {
    const body = '{"id":1,"domain":"demo.myshopify.com"}';
    const digest = createHmac("sha256", SECRET).update(body, "utf8").digest("base64");
    expect(verifyWebhookHmac(body, digest, SECRET)).toBe(true);
  });

  it("rechaza body alterado", () => {
    const body = '{"id":1}';
    const digest = createHmac("sha256", SECRET).update(body, "utf8").digest("base64");
    expect(verifyWebhookHmac('{"id":2}', digest, SECRET)).toBe(false);
  });

  it("rechaza header ausente", () => {
    expect(verifyWebhookHmac("{}", null, SECRET)).toBe(false);
  });
});
