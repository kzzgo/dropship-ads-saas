import { beforeEach, describe, expect, it, vi } from "vitest";

const createSignedUrls = vi.fn();
const createServiceClient = vi.fn(() => ({
  storage: { from: () => ({ createSignedUrls }) },
}));
vi.mock("../src/lib/supabase/server", () => ({ createServiceClient }));

const { ownedStoragePaths, signStoragePaths } = await import("../src/lib/ai/storage");

const ME = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

describe("ownedStoragePaths", () => {
  it("conserva paths propios", () => {
    const p = `${ME}/gen-1/0.png`;
    expect(ownedStoragePaths([p], ME)).toEqual([p]);
  });

  it("descarta paths de otro usuario", () => {
    expect(ownedStoragePaths([`${OTHER}/gen-1/0.png`], ME)).toEqual([]);
  });

  it("descarta prefijos parciales (sin barra)", () => {
    expect(ownedStoragePaths([`${ME}x/a.png`, `${ME}`], ME)).toEqual([]);
  });

  it.each([
    `${ME}/../${OTHER}/file`,
    "../x",
    `${ME}/foo/../bar`,
    "",
    `${ME}/`,
  ])("descarta %j", (bad) => {
    expect(ownedStoragePaths([bad], ME)).toEqual([]);
  });

  it("descarta no-strings", () => {
    expect(ownedStoragePaths([null, undefined, 42, {}, ["a"]] as unknown[], ME)).toEqual([]);
  });

  it("mezcla: solo devuelve los propios", () => {
    const mine = `${ME}/g/0.png`;
    expect(ownedStoragePaths([mine, `${OTHER}/g/0.png`, `${ME}/../x`, 1], ME)).toEqual([mine]);
  });
});

describe("signStoragePaths", () => {
  beforeEach(() => {
    createSignedUrls.mockReset();
    createServiceClient.mockClear();
  });

  it("lista vacía → [] sin llamar al cliente", async () => {
    expect(await signStoragePaths([], ME)).toEqual([]);
    expect(createServiceClient).not.toHaveBeenCalled();
  });

  it("solo ajenos → [] sin llamar al cliente", async () => {
    expect(await signStoragePaths([`${OTHER}/g/0.png`, `${ME}/../x`], ME)).toEqual([]);
    expect(createServiceClient).not.toHaveBeenCalled();
    expect(createSignedUrls).not.toHaveBeenCalled();
  });

  it("mezcla: solo firma los propios", async () => {
    const mine = `${ME}/g/0.png`;
    createSignedUrls.mockResolvedValue({ data: [{ signedUrl: "https://signed.test/a" }], error: null });
    const out = await signStoragePaths([mine, `${OTHER}/g/0.png`, "../x"], ME, 60);
    expect(createSignedUrls).toHaveBeenCalledWith([mine], 60);
    expect(out).toEqual(["https://signed.test/a"]);
  });
});
