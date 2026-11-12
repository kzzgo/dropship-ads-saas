import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseGeneratorFields } from "@/lib/ai/schemas";

describe("esquema generador", () => {
  it.each(["https://shop.com/p?id=1", "http://a.io", "  https://a.io/x  "])(
    "URL válida %s",
    (u) => expect(parseGeneratorFields({ product_url: u, format: "1:1" }).success).toBe(true),
  );
  it("recorta la URL", () => {
    const r = parseGeneratorFields({ product_url: "  https://a.io/x ", format: "9:16" });
    expect(r.success && r.data.product_url).toBe("https://a.io/x");
  });
  it.each(["ftp://a.io/f", "javascript:alert(1)", "no es url", "https://a.io/" + "x".repeat(2100)])(
    "URL inválida %s",
    (u) => expect(parseGeneratorFields({ product_url: u, format: "1:1" }).success).toBe(false),
  );
  it("URL vacía = ausente (opcional); null/espacios no rompen", () => {
    const r = parseGeneratorFields({ product_url: "   ", format: "1:1" });
    expect(r.success && r.data.product_url).toBeUndefined();
  });
  it("formato válido, por defecto e inválido", () => {
    expect(parseGeneratorFields({ format: "3:4" }).success).toBe(true);
    const d = parseGeneratorFields({});
    expect(d.success && d.data.format).toBe("1:1");
    expect(parseGeneratorFields({ format: "4:5" }).success).toBe(false);
  });
});

const insert = vi.fn();
const launchGeneration = vi.fn();
vi.mock("@/lib/user-keys", () => ({ getUserProviderKey: async () => "key" }));
vi.mock("next/server", async (orig) => ({
  ...(await orig<typeof import("next/server")>()),
  after: (fn: () => unknown) => void fn(),
}));
vi.mock("@/lib/ai/run-generation", () => ({
  launchGeneration: (...a: unknown[]) => launchGeneration(...a),
}));
vi.mock("@/lib/supabase/server", () => ({
  // Cliente de usuario: solo auth + SELECT del preset (0017 le revoca los writes de generations).
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            single: async () => ({ data: { id: "p1", name: "n", frontmatter: {}, content: "" } }),
          }),
        }),
      }),
    }),
  }),
  // Service client: INSERT/UPDATE de generations.
  createServiceClient: () => ({
    from: () => ({
      insert: (row: unknown) => {
        insert(row);
        return { select: () => ({ single: async () => ({ data: { id: "g1", ...(row as object) } }) }) };
      },
      update: () => ({ eq: async () => ({}) }),
    }),
  }),
}));

const post = async (body: unknown) => {
  const { POST } = await import("@/app/api/generator/runs/route");
  return POST(new Request("http://x/api/generator/runs", { method: "POST", body: JSON.stringify(body) }));
};

describe("POST /api/generator/runs campos", () => {
  beforeEach(() => {
    insert.mockReset();
    launchGeneration.mockReset();
  });

  it("400 invalid_input con fields", async () => {
    const res = await post({
      presetId: "p1",
      kind: "static",
      input: { product_url: "ftp://x.io", format: "4:5" },
    });
    expect(res.status).toBe(400);
    const j = await res.json();
    expect(j.code).toBe("validation_failed");
    expect(Object.keys(j.fields).sort()).toEqual(["format", "product_url"]);
    expect(insert).not.toHaveBeenCalled();
  });

  it("guarda product_url y format en input", async () => {
    const res = await post({
      presetId: "p1",
      kind: "static",
      source_ad_id: "ad1",
      input: { product_name: "X", product_url: " https://a.io/p ", format: "9:16" },
    });
    expect(res.status).toBe(202);
    expect(insert.mock.calls[0]![0].input).toMatchObject({
      product_url: "https://a.io/p",
      format: "9:16",
      aspect_ratio: "9:16",
      source_ad_id: "ad1",
    });
  });

  it("descarta claves extra de input", async () => {
    const res = await post({
      presetId: "p1",
      kind: "static",
      input: { product_name: "X", format: "1:1", evil: "x", nested: { a: 1 } },
    });
    expect(res.status).toBe(202);
    const saved = insert.mock.calls[0]![0].input;
    expect(saved).not.toHaveProperty("evil");
    expect(saved).not.toHaveProperty("nested");
    expect(saved.product_name).toBe("X");
  });

  it("400 si un campo excede su límite (brief enorme) y no inserta", async () => {
    const res = await post({
      presetId: "p1",
      kind: "static",
      input: { format: "1:1", brief: "x".repeat(20_000) },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("validation_failed");
    expect(insert).not.toHaveBeenCalled();
  });

  it("400 si el input serializado supera 16 KB (source_ad_id enorme) y no inserta", async () => {
    const res = await post({
      presetId: "p1",
      kind: "static",
      source_ad_id: "a".repeat(17_000),
      input: { format: "1:1" },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("validation_failed");
    expect(insert).not.toHaveBeenCalled();
  });

  it("400 si body.source_ad_id supera 100 caracteres y no inserta", async () => {
    const res = await post({
      presetId: "p1",
      kind: "static",
      source_ad_id: "a".repeat(101),
      input: { format: "1:1" },
    });
    expect(res.status).toBe(400);
    const j = await res.json();
    expect(j.code).toBe("validation_failed");
    expect(j.fields.source_ad_id).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });
});
