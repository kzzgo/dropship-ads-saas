import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/mocks", () => ({ advertisers: [] }));

import { mapAdvertiser, queryAdvertiserByPageId, queryAdvertisers, type AdvertiserRow, type AdvertisersClient } from "@/lib/data/advertisers";

const row: AdvertiserRow = {
  platform: "meta", page_id: "p1", name: "Acme", avatar_url: null, country: "FR",
  ads_count: 5, active_ads_count: 3, first_seen: "2026-01-01T00:00:00Z", last_seen: "2026-01-11T00:00:00Z",
};

function fake(result: { data: unknown; error: { message: string } | null }) {
  const calls: unknown[][] = [];
  const client: AdvertisersClient = {
    from: (t) => ({
      select: (c) => ({
        order: (col, o) => ({ limit: (n) => (calls.push([t, c, "order", col, o.ascending, n]), Promise.resolve(result)) }),
        eq: (col, v) => ({ limit: (n) => (calls.push([t, c, "eq", col, v, n]), Promise.resolve(result)) }),
      }),
    }),
  };
  return { client, calls };
}

describe("mapAdvertiser", () => {
  it("usa page_id como id y mapea contadores", () => {
    expect(mapAdvertiser(row)).toMatchObject({ id: "p1", name: "Acme", logoUrl: "", country: "FR", activeAds: 3, avgDaysActive: 10 });
  });
  it("aplica defaults con nulos", () => {
    const a = mapAdvertiser({ ...row, name: null, country: null, active_ads_count: null, first_seen: null, last_seen: null });
    expect(a).toMatchObject({ name: "Anunciante desconocido", country: "ES", activeAds: 0, avgDaysActive: 0 });
  });
});

describe("queries", () => {
  it("listAdvertisers lee de la tabla ordenando por active_ads_count", async () => {
    const { client, calls } = fake({ data: [row], error: null });
    const out = await queryAdvertisers(client);
    expect(out).toHaveLength(1);
    expect(calls[0].slice(0, 5)).toEqual(["advertisers", expect.stringContaining("page_id"), "order", "active_ads_count", false]);
  });
  it("getAdvertiserById filtra por page_id y devuelve null si no hay", async () => {
    const { client, calls } = fake({ data: [], error: null });
    expect(await queryAdvertiserByPageId(client, "zz")).toBeNull();
    expect(calls[0].slice(2, 5)).toEqual(["eq", "page_id", "zz"]);
  });
  it("propaga errores", async () => {
    await expect(queryAdvertisers(fake({ data: null, error: { message: "boom" } }).client)).rejects.toThrow("advertisers: boom");
  });
});
