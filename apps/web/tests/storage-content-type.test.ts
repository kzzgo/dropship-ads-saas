import { beforeEach, describe, expect, it, vi } from "vitest";

const upload = vi.fn(async () => ({ error: null }));
const updatePatch = vi.fn();
const GEN = {
  id: "g1",
  user_id: "u1",
  status: "waiting",
  kie_task_id: "t1",
};
const getKieTaskDetails = vi.fn();

vi.mock("../src/lib/supabase/server", () => ({
  createServiceClient: () => ({
    storage: { from: () => ({ upload }) },
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: GEN }) }) }),
      update: (patch: unknown) => {
        updatePatch(patch);
        return {
          eq: () => ({
            select: () => ({ single: async () => ({ data: { ...GEN, ...(patch as object) } }) }),
          }),
        };
      },
    }),
  }),
}));
vi.mock("../src/lib/user-keys", () => ({ getUserProviderKey: async () => "k" }));
vi.mock("../src/lib/ai/kie", () => ({ getKieTaskDetails, createKieTask: vi.fn() }));
vi.mock("../src/lib/ai/claude", () => ({ createClaudeMessage: vi.fn(), extractToolUses: vi.fn() }));

const { resolveUploadContentType, copyResultsToStorage, UnsupportedMediaTypeError } = await import(
  "../src/lib/ai/storage"
);
const { syncGenerationFromKie } = await import("../src/lib/ai/run-generation");
const { GENERATION_ERROR_MESSAGES } = await import("../src/lib/ai/error-codes");

describe("resolveUploadContentType", () => {
  it.each(["image/png", "image/jpeg", "image/webp", "video/mp4", "video/webm"])("conserva %s", (t) => {
    expect(resolveUploadContentType(t, "https://cdn/x")).toBe(t);
  });
  it("recorta parámetros y normaliza", () => {
    expect(resolveUploadContentType("image/png; charset=binary", "https://cdn/x")).toBe("image/png");
    expect(resolveUploadContentType("video/mp4; codecs=avc1", "https://cdn/x")).toBe("video/mp4");
    expect(resolveUploadContentType("  IMAGE/PNG ", "https://cdn/x")).toBe("image/png");
  });
  it("image/jpg → image/jpeg", () => {
    expect(resolveUploadContentType("image/jpg", "https://cdn/x")).toBe("image/jpeg");
  });
  it("octet-stream o ausente: deriva de la extensión de la URL", () => {
    expect(resolveUploadContentType("application/octet-stream", "https://cdn/a/file.png")).toBe("image/png");
    expect(resolveUploadContentType(null, "https://cdn/a/file.jpg?sig=1")).toBe("image/jpeg");
    expect(resolveUploadContentType(null, "https://cdn/a/file.JPEG")).toBe("image/jpeg");
  });
  it("fuera de la lista → null", () => {
    expect(resolveUploadContentType("application/octet-stream", "https://cdn/a/file")).toBeNull();
    expect(resolveUploadContentType("text/html", "https://cdn/a/page.html")).toBeNull();
    expect(resolveUploadContentType(null, "https://cdn/a/file.gif")).toBeNull();
  });
});

const mockFetch = (type: string | null) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("data", { status: 200, headers: type ? { "content-type": type } : {} })),
  );

describe("copyResultsToStorage", () => {
  beforeEach(() => upload.mockClear());

  it("sube con el tipo normalizado y extensión coherente", async () => {
    mockFetch("image/jpg");
    const paths = await copyResultsToStorage({ userId: "u1", generationId: "g1", resultUrls: ["https://cdn/x"] });
    expect(paths).toEqual(["u1/g1/0.jpg"]);
    expect(upload).toHaveBeenCalledWith("u1/g1/0.jpg", expect.anything(), { contentType: "image/jpeg", upsert: true });
  });

  it("tipo no soportado: lanza y no sube", async () => {
    mockFetch("text/html");
    await expect(
      copyResultsToStorage({ userId: "u1", generationId: "g1", resultUrls: ["https://cdn/x"] }),
    ).rejects.toBeInstanceOf(UnsupportedMediaTypeError);
    expect(upload).not.toHaveBeenCalled();
  });
});

describe("syncGenerationFromKie con tipo no soportado", () => {
  beforeEach(() => {
    upload.mockClear();
    updatePatch.mockClear();
  });

  it("marca fail con unsupported_media_type y finished_at, sin subir", async () => {
    getKieTaskDetails.mockResolvedValue({
      state: "success",
      creditsConsumed: 1,
      resultUrls: ["https://cdn/x"],
    });
    mockFetch("application/octet-stream");
    const out = await syncGenerationFromKie("g1");
    expect(upload).not.toHaveBeenCalled();
    const patch = updatePatch.mock.calls[0]![0] as Record<string, unknown>;
    expect(patch.status).toBe("fail");
    expect(patch.error).toBe("unsupported_media_type");
    expect(typeof patch.finished_at).toBe("string");
    expect(patch.outputs).toBeUndefined();
    expect(out.status).toBe("fail");
    expect(GENERATION_ERROR_MESSAGES.unsupported_media_type).toMatch(/medio/);
  });
});
