import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const createKieTask = vi.fn(async (..._a: unknown[]) => ({ taskId: "t1" })) // eslint-disable-line @typescript-eslint/no-unused-vars;
vi.mock("@/lib/ai/kie", () => ({ createKieTask: (...a: unknown[]) => createKieTask(...a), getKieTaskDetails: vi.fn() }));
vi.mock("@/lib/ai/claude", () => ({
  createClaudeMessage: async () => ({ content: [] }),
  extractToolUses: () => [{ name: "kie_create_image", input: { prompt: "x" } }],
}));
vi.mock("@/lib/user-keys", () => ({ getUserProviderKey: async () => "key" }));
vi.mock("@/lib/ai/storage", () => ({ copyResultsToStorage: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createServiceClient: () => ({
    from: () => ({ update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: {}, error: null }) }), then: (r: (v: unknown) => void) => r({ error: null }) }) }) }),
  }),
}));

import { launchGeneration } from "@/lib/ai/run-generation";
import { verifyKieWebhookToken } from "@/lib/ai/kie-webhook-token";

const SECRET = "test-secret-not-real";
const GEN = "3f2b8c1e-5a4d-4e7b-9c1a-2d6e8f0a1b3c";
const run = () =>
  launchGeneration({
    generation: { id: GEN, user_id: "u1", kind: "image", input: {} } as never,
    preset: {} as never,
  }).catch(() => undefined);

describe("launchGeneration callBackUrl", () => {
  let logs: string[];
  beforeEach(() => {
    logs = [];
    createKieTask.mockClear();
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.test");
    vi.spyOn(console, "log").mockImplementation((l) => void logs.push(String(l)));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("con secreto: callBackUrl con generationId y token válido (prefijo kie-webhook:)", async () => {
    vi.stubEnv("KIE_WEBHOOK_SECRET", SECRET);
    await run();
    const url = new URL((createKieTask.mock.calls[0]![1] as { callBackUrl: string }).callBackUrl);
    expect(url.origin + url.pathname).toBe("https://app.example.test/api/generator/webhooks/kie");
    expect(url.searchParams.get("generationId")).toBe(GEN);
    expect(verifyKieWebhookToken(GEN, url.searchParams.get("token")!, SECRET)).toBe(true);
    expect(logs.join("\n")).not.toContain("kie_webhook_secret_missing");
  });

  it("sin secreto: callBackUrl undefined y warn sin fugas", async () => {
    vi.stubEnv("KIE_WEBHOOK_SECRET", "");
    await run();
    expect((createKieTask.mock.calls[0]![1] as { callBackUrl?: string }).callBackUrl).toBeUndefined();
    const out = logs.join("\n");
    expect(out).toContain("kie_webhook_secret_missing");
    expect(out).not.toMatch(/token=|app\.example\.test|test-secret/);
  });
});
