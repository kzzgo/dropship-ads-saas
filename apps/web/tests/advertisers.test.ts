import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/mocks", () => ({ advertisers: [] }));

import {
  mapAdvertiser,
  queryAdvertiserByPageId,
  queryAdvertisers,
  queryAdvertisersByPageIds,
  type AdvertiserRow,
  type AdvertisersClient,
} from "@/lib/data/advertisers";

const row: AdvertiserRow = {
  platform: "meta", page_id: "p1", name: "Acme", avatar_url: null, country: "FR",
  ads_count: 5, active_ads_count: 3, first_seen: "2026-01-01T00:00:00Z", last_seen: "2026-01-11T00:00:00Z",
  niche: "beauty", store_url: "acme.com",
};

type Result = { data: unknown; count?: number | null; error: { message: string } | null };

/** Fake encadenable: registra cada llamada del builder y responde con `results` en orden. */
function fake(...results: Result[]) {
  const calls: unknown[][] = [];
  let i = 0;
  const next = () => Promise.resolve(results[Math.min(i++, results.length - 1)]);
  const q = {
    order: (...a: unknown[]) => (calls.push(["order", ...a]), q),
    eq: (...a: unknown[]) => (calls.push(["eq", ...a]), q),
    in: (...a: unknown[]) => (calls.push(["in", ...a]), q),
    range: (...a: unknown[]) => (calls.push(["range", ...a]), next()),
    limit: (...a: unknown[]) => (calls.push(["limit", ...a]), next()),
  };
  const client: AdvertisersClient = {
    from: (t) => ({ select: (c, o) => (calls.push(["select", t, c, o]), q as never) }),
  };
  return { client, calls };
}

describe("mapAdvertiser", () => {
  it("usa page_id como id y mapea contadores, niche y storeUrl", () => {
    expect(mapAdvertiser(row)).toMatchObject({
      id: "p1", name: "Acme", logoUrl: "", country: "FR", activeAds: 3, avgDaysActive: 10,
      niche: "beauty", storeUrl: "https://acme.com",
    });
  });
  it("aplica defaults con nulos y niche inválido", () => {
    const a = mapAdvertiser({ ...row, name: null, country: null, active_ads_count: null, first_seen: null, last_seen: null, niche: "xx", store_url: null });
    expect(a).toMatchObject({ name: "Anunciante desconocido", country: "ES", activeAds: 0, avgDaysActive: 0, niche: "gadgets", storeUrl: "" });
  });
  it("respeta store_url que ya trae esquema", () => {
    expect(mapAdvertiser({ ...row, store_url: "http://x.io" }).storeUrl).toBe("http://x.io");
  });
});

describe("queryAdvertisers (paginación)", () => {
  it("usa count exact, orden estable y range de la página", async () => {
    const { client, calls } = fake({ data: [row], count: 30, error: null });
    const out = await queryAdvertisers(client, { page: 2, pageSize: 10 });
    expect(out).toMatchObject({ total: 30, page: 2, pageSize: 10, pageCount: 3 });
    expect(out.items).toHaveLength(1);
    expect(calls).toEqual([
      ["select", "advertisers", expect.stringContaining("store_url"), { count: "exact" }],
      ["order", "active_ads_count", { ascending: false }],
      ["order", "id", { ascending: false }],
      ["range", 10, 19],
    ]);
  });
  it("acota una página fuera de rango y relee la última", async () => {
    const { client, calls } = fake({ data: [], count: 25, error: null }, { data: [row], count: 25, error: null });
    const out = await queryAdvertisers(client, { page: 99, pageSize: 10 });
    expect(out.page).toBe(3);
    expect(out.items).toHaveLength(1);
    expect(calls.filter((c) => c[0] === "range")).toEqual([["range", 980, 989], ["range", 20, 29]]);
  });
  it("sin filas: pageCount 1 y page 1; sin tope de 1000", async () => {
    const { client, calls } = fake({ data: [], count: 0, error: null });
    expect(await queryAdvertisers(client)).toMatchObject({ total: 0, page: 1, pageCount: 1, items: [] });
    expect(calls.some((c) => c[0] === "limit")).toBe(false);
  });
  it("propaga errores", async () => {
    await expect(queryAdvertisers(fake({ data: null, error: { message: "boom" } }).client)).rejects.toThrow("advertisers: boom");
  });
});

describe("lookups", () => {
  it("getAdvertiserById filtra por plataforma (default meta) y page_id", async () => {
    const { client, calls } = fake({ data: [], error: null });
    expect(await queryAdvertiserByPageId(client, "zz")).toBeNull();
    expect(calls.filter((c) => c[0] === "eq")).toEqual([["eq", "platform", "meta"], ["eq", "page_id", "zz"]]);
  });
  it("getAdvertiserById acepta otra plataforma", async () => {
    const { client, calls } = fake({ data: [{ ...row, platform: "tiktok" }], error: null });
    expect((await queryAdvertiserByPageId(client, "p1", "tiktok"))?.id).toBe("p1");
    expect(calls).toContainEqual(["eq", "platform", "tiktok"]);
  });
  it("queryAdvertisersByPageIds deduplica y no consulta con lista vacía", async () => {
    const { client, calls } = fake({ data: [row], error: null });
    expect(await queryAdvertisersByPageIds(client, [])).toEqual([]);
    expect(calls).toHaveLength(0);
    await queryAdvertisersByPageIds(client, ["p1", "p1", "p2"]);
    expect(calls).toContainEqual(["in", "page_id", ["p1", "p2"]]);
    expect(calls).toContainEqual(["limit", 2]);
  });
});
