import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { parsePresetMarkdown } from "@/lib/ai/parse-preset";

const getUserProviderKey = vi.fn();
vi.mock("@/lib/user-keys", () => ({
  getUserProviderKey: (...a: unknown[]) => getUserProviderKey(...a),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
  }),
  createServiceClient: () => ({}),
}));
vi.mock("@/lib/ai/run-generation", () => ({ launchGeneration: vi.fn() }));

describe("parsePresetMarkdown (ugc-static fixture)", () => {
  it("parsea frontmatter y cuerpo", () => {
    const raw = readFileSync(
      path.resolve(__dirname, "../src/lib/ai/fixtures/ugc-static.md"),
      "utf8",
    );
    const p = parsePresetMarkdown(raw, "fallback");
    expect(p.frontmatter.type).toBe("static");
    expect(p.frontmatter.style).toBe("ugc-product");
    expect(p.frontmatter.name).toBe("UGC product hero");
    expect(p.frontmatter.params).toEqual({ aspect_ratio: "9:16", resolution: "1K" });
    expect(p.content).toContain("Meta ads creative director");
  });
});

describe("POST /api/generator/runs sin keys", () => {
  beforeEach(() => getUserProviderKey.mockReset());

  it.each([
    ["ninguna", null, null],
    ["solo claude", "sk-c", null],
    ["solo kie", null, "k"],
  ])("400 missing_keys (%s)", async (_n, claude, kie) => {
    getUserProviderKey.mockImplementation(async (_u: string, p: string) =>
      p === "claude" ? claude : kie,
    );
    const { POST } = await import("@/app/api/generator/runs/route");
    const res = await POST(
      new Request("http://x/api/generator/runs", {
        method: "POST",
        body: JSON.stringify({ presetId: "p1", kind: "static", input: {} }),
      }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("missing_keys");
  });
});
