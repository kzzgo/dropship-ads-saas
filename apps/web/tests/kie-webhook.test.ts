import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sync = vi.fn<(id: string) => Promise<object>>(async () => ({}));
const createServiceClient = vi.fn();
let foundRow: { id: string } | null = null;
const eqCalls: Array<[string, string]> = [];

vi.mock("@/lib/ai/run-generation", () => ({ syncGenerationFromKie: (id: string) => sync(id) }));
vi.mock("@/lib/supabase/server", () => ({
  createServiceClient: () => {
    createServiceClient();
    const chain = {
      select: () => chain,
      eq: (c: string, v: string) => (eqCalls.push([c, v]), chain),
      maybeSingle: async () => ({ data: foundRow, error: null }),
    };
    return { from: () => chain };
  },
}));

import { POST } from "@/app/api/generator/webhooks/kie/route";
import { signKieWebhookToken, verifyKieWebhookToken } from "@/lib/ai/kie-webhook-token";

const SECRET = "test-secret-not-real";
const GEN = "3f2b8c1e-5a4d-4e7b-9c1a-2d6e8f0a1b3c";
const good = () => signKieWebhookToken(GEN, SECRET);

function req(opts: { token?: string | null; gen?: string; body?: unknown; raw?: string; ip?: string } = {}) {
  const q = new URLSearchParams();
  q.set("generationId", opts.gen ?? GEN);
  if (opts.token !== null) q.set("token", opts.token ?? good());
  return new Request(`https://app.example.test/api/generator/webhooks/kie?${q}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": opts.ip ?? "10.0.0.1" },
    body: opts.raw ?? JSON.stringify(opts.body ?? { data: { taskId: "task-1" } }),
  });
}

describe("webhook kie", () => {
  beforeEach(() => {
    vi.stubEnv("KIE_WEBHOOK_SECRET", SECRET);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    sync.mockClear();
    createServiceClient.mockClear();
    eqCalls.length = 0;
    foundRow = { id: GEN };
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("token y body válidos + fila → 200 {ok:true} y sync", async () => {
    const res = await POST(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sync).toHaveBeenCalledWith(GEN);
    expect(eqCalls).toContainEqual(["kie_task_id", "task-1"]);
  });

  it("acepta taskId en la raíz del body", async () => {
    const res = await POST(req({ body: { taskId: "task-1" } }));
    expect(res.status).toBe(200);
    expect(sync).toHaveBeenCalled();
  });

  it.each([
    ["ausente", null],
    ["incorrecto", "0".repeat(64)],
    ["mal formado", "xyz"],
    ["longitud distinta", "ab"],
  ])("token %s → 401 genérico sin tocar BD ni sync", async (_n, token) => {
    const res = await POST(req({ token }));
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.code).toBe("unauthorized");
    expect(JSON.stringify(body)).not.toMatch(/task-1|matched/);
    expect(createServiceClient).not.toHaveBeenCalled();
    expect(sync).not.toHaveBeenCalled();
  });

  it("token de otra generación → 401", async () => {
    const other = signKieWebhookToken("11111111-1111-4111-8111-111111111111", SECRET);
    expect((await POST(req({ token: other }))).status).toBe(401);
  });

  it("generationId no uuid → 401", async () => {
    expect((await POST(req({ gen: "nope" }))).status).toBe(401);
  });

  it("sin KIE_WEBHOOK_SECRET → 401", async () => {
    vi.stubEnv("KIE_WEBHOOK_SECRET", "");
    expect((await POST(req())).status).toBe(401);
  });

  it("JSON inválido → 400 invalid_json", async () => {
    const res = await POST(req({ raw: "{nope" }));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("invalid_json");
    expect(createServiceClient).not.toHaveBeenCalled();
  });

  it.each([[{}], [{ data: {} }], [{ taskId: 5 }], ["null"], [[]]])(
    "body sin taskId válido %j → 400 validation_failed",
    async (body) => {
      const res = await POST(req(body === "null" ? { raw: "null" } : { body }));
      expect(res.status).toBe(400);
      expect((await res.json()).code).toBe("validation_failed");
      expect(sync).not.toHaveBeenCalled();
    },
  );

  it("fila no encontrada → misma respuesta que encontrada", async () => {
    const found = await POST(req());
    const foundBody = await found.json();
    foundRow = null;
    sync.mockClear();
    const missing = await POST(req());
    expect(missing.status).toBe(found.status);
    expect(await missing.json()).toEqual(foundBody);
    expect(foundBody).not.toHaveProperty("matched");
    expect(sync).not.toHaveBeenCalled();
  });

  it("sync lanza → 500 internal_error sin detalle", async () => {
    sync.mockRejectedValueOnce(new Error("secret db detail"));
    const res = await POST(req());
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.code).toBe("internal_error");
    expect(JSON.stringify(body)).not.toMatch(/secret db detail/);
  });

  it("token de 64 caracteres no hex → 401 sin tocar BD", async () => {
    const res = await POST(req({ token: "z".repeat(64) }));
    expect(res.status).toBe(401);
    expect(createServiceClient).not.toHaveBeenCalled();
    expect(sync).not.toHaveBeenCalled();
  });

  it("fallos de auth por IP → 429 al superar el límite", async () => {
    let last = 0;
    for (let i = 0; i < 40; i++) last = (await POST(req({ token: null, ip: "10.9.9.9" }))).status;
    expect(last).toBe(429);
  });

  it("IP agotada o fail:unknown agotado no bloquea HMAC válido", async () => {
    for (let i = 0; i < 40; i++) await POST(req({ token: null, ip: "10.8.8.8" }));
    expect((await POST(req({ ip: "10.8.8.8" }))).status).toBe(200);

    const noIp = (token: string | null) => {
      const q = new URLSearchParams({ generationId: GEN });
      if (token) q.set("token", token);
      return new Request(`https://app.example.test/api/generator/webhooks/kie?${q}`, {
        method: "POST",
        body: JSON.stringify({ taskId: "task-1" }),
      });
    };
    let last = 0;
    for (let i = 0; i < 40; i++) last = (await POST(noIp(null))).status;
    expect(last).toBe(429);
    const gen2 = "11111111-1111-4111-8111-111111111111";
    const q = new URLSearchParams({ generationId: gen2, token: signKieWebhookToken(gen2, SECRET) });
    const ok = await POST(
      new Request(`https://app.example.test/api/generator/webhooks/kie?${q}`, {
        method: "POST",
        body: JSON.stringify({ taskId: "task-1" }),
      }),
    );
    expect(ok.status).toBe(200);
  });

  it("peticiones válidas repetidas de una generación → 429 (ok:<generationId>)", async () => {
    const gen = "22222222-2222-4222-8222-222222222222";
    let last = 0;
    for (let i = 0; i < 25; i++) last = (await POST(req({ gen, token: signKieWebhookToken(gen, SECRET) }))).status;
    expect(last).toBe(429);
  });

  it("Content-Length > 64KiB → 413 sin leer body ni tocar BD", async () => {
    const r = req();
    const json = vi.spyOn(r, "json");
    const big = new Request(r.url, {
      method: "POST",
      headers: { "content-length": "65537", "x-forwarded-for": "10.0.0.2" },
      body: "{}",
    });
    const bigJson = vi.spyOn(big, "json");
    const res = await POST(big);
    expect(res.status).toBe(413);
    expect((await res.json()).code).toBe("payload_too_large");
    expect(bigJson).not.toHaveBeenCalled();
    expect(json).not.toHaveBeenCalled();
    expect(createServiceClient).not.toHaveBeenCalled();
  });
});

describe("verifyKieWebhookToken", () => {
  it("firma/verifica y rechaza longitudes distintas sin lanzar", () => {
    expect(verifyKieWebhookToken(GEN, good(), SECRET)).toBe(true);
    expect(verifyKieWebhookToken(GEN, good().slice(2), SECRET)).toBe(false);
    expect(verifyKieWebhookToken(GEN, good(), "otro")).toBe(false);
  });
  it("usa el prefijo de dominio kie-webhook:", () => {
    const legacy = createHmac("sha256", SECRET).update(GEN).digest("hex");
    const prefixed = createHmac("sha256", SECRET).update(`kie-webhook:${GEN}`).digest("hex");
    expect(good()).toBe(prefixed);
    expect(verifyKieWebhookToken(GEN, legacy, SECRET)).toBe(false);
  });
});
