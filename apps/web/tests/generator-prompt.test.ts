import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/user-keys", () => ({ getUserProviderKey: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createServiceClient: () => ({}) }));

describe("buildGenerationPrompt", () => {
  it("incluye product_url y format", async () => {
    const { buildGenerationPrompt } = await import("@/lib/ai/run-generation");
    const { userMsg } = buildGenerationPrompt({
      kind: "static",
      preset: { name: "n", frontmatter: { type: "static", name: "n" }, content: "body" },
      input: { product_url: "https://a.io/p", format: "3:4" },
    });
    expect(userMsg).toContain("Product URL: https://a.io/p");
    expect(userMsg).toContain('aspect_ratio "3:4"');
  });
});
