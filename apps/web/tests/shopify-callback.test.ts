import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next/server", async (orig) => ({
  ...(await orig<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.mock("@/lib/shopify/hmac", () => ({ verifyOAuthHmac: () => true }));
vi.mock("@/lib/shopify/env", () => ({
  requireShopifyEnv: () => ({ apiKey: "k", apiSecret: "s", appUrl: "https://app.example.test" }),
}));
vi.mock("@/lib/auth", () => ({ getUserIdFromRequest: async () => "user-1" }));
vi.mock("@/lib/shopify/token-store", () => ({ encryptTokenColumns: vi.fn() }));
vi.mock("@/lib/shopify/webhooks-register", () => ({ registerMandatoryWebhooks: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createServiceClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
    }),
    rpc: vi.fn(),
  }),
}));

import { GET } from "@/app/api/shopify/callback/route";
import { OAUTH_STATE_COOKIE } from "@/lib/shopify/constants";

function makeReq() {
  const state = "nonce.user-1";
  const url = `https://app.example.test/api/shopify/callback?shop=demo.myshopify.com&code=c&state=${state}`;
  return new NextRequest(url, { headers: { cookie: `${OAUTH_STATE_COOKIE}=${state}` } });
}

describe("shopify/callback: intercambio de token con respuestas anómalas", () => {
  beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => vi.unstubAllGlobals());

  async function expectProviderError(res: Response) {
    expect(res.status).toBe(502);
    const body = await res.json();
    expect(body.code).toBe("provider_error");
  }

  it("200 sin access_token → provider_error 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ scope: "x" }), { status: 200 })));
    await expectProviderError(await GET(makeReq()));
  });

  it("200 con body no JSON → provider_error 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>oops</html>", { status: 200 })));
    await expectProviderError(await GET(makeReq()));
  });

  it("error de red en fetch → provider_error 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    await expectProviderError(await GET(makeReq()));
  });

  it("tokenRes !ok → provider_error 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("upstream error", { status: 500 })));
    await expectProviderError(await GET(makeReq()));
  });

  it("timeout de fetch → provider_error 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("timed out", "TimeoutError"); }));
    await expectProviderError(await GET(makeReq()));
  });

  it("navegación del navegador + provider_error → redirect a /shopify?shopify_error=provider", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("x", { status: 500 })));
    const state = "nonce.user-1";
    const req = new NextRequest(
      `https://app.example.test/api/shopify/callback?shop=demo.myshopify.com&code=c&state=${state}`,
      { headers: { cookie: `${OAUTH_STATE_COOKIE}=${state}`, "sec-fetch-mode": "navigate" } },
    );
    const res = await GET(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://app.example.test/shopify?shopify_error=provider");
  });
});
