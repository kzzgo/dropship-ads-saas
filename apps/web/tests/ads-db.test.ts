import { describe, expect, it, vi } from "vitest";
import {
  applyAdFilters,
  mapAdRow,
  mapSnapshotRows,
  normalizeCta,
  sanitizeSearch,
  type AdRow,
  type FilterBuilder,
} from "@/lib/data/ads-db";

const row: AdRow = {
  id: 42,
  platform: "meta",
  ad_archive_id: "1234567890123456",
  page_id: "987654321",
  advertiser: "Demo Store",
  first_seen: "2026-09-20T10:00:00Z",
  last_seen: "2026-11-04T10:00:00Z",
  days_active: 45,
  body: "Our best-selling posture corrector",
  title: "Shop Now – Free Shipping",
  cta: "SHOP_NOW",
  media_urls: ["https://example.com/creative1.mp4", "https://example.com/thumb.jpg"],
  landing_url: "https://demostore.example.com/products/posture",
  countries: ["ES", "FR"],
  variants_count: 3,
  creative_hash: "abc",
  eu_total_reach: "85000",
  score_total: 64.554,
  publisher_platforms: ["FACEBOOK", "instagram", "threads"],
  raw: { niche: "health" },
};

describe("mapAdRow", () => {
  it("mapea una fila de ads_search al contrato Ad", () => {
    const ad = mapAdRow(row);
    expect(ad).toMatchObject({
      id: "42",
      platform: "meta",
      advertiser: "Demo Store",
      headline: "Shop Now – Free Shipping",
      cta: "shop_now",
      format: "video",
      is_video: true,
      niche: "health",
      days_active: 45,
      variants_count: 3,
      eu_total_reach: 85000,
      score_total: 64.55,
      thumb_url: "https://example.com/thumb.jpg",
      publisher_platforms: ["facebook", "instagram"],
    });
  });

  it("aplica defaults con columnas nulas", () => {
    const ad = mapAdRow({
      ...row,
      advertiser: null,
      title: null,
      body: null,
      cta: null,
      media_urls: null,
      countries: null,
      eu_total_reach: null,
      score_total: null,
      publisher_platforms: null,
      raw: null,
    });
    expect(ad.advertiser).toBe("Anunciante desconocido");
    expect(ad.cta).toBe("learn_more");
    expect(ad.format).toBe("image");
    expect(ad.eu_total_reach).toBeNull();
    expect(ad.score_total).toBe(0);
    expect(ad.countries).toEqual([]);
  });
});

describe("helpers", () => {
  it("normalizeCta", () => {
    expect(normalizeCta("Buy now")).toBe("buy_now");
    expect(normalizeCta("WATCH_MORE")).toBe("learn_more");
  });
  it("sanitizeSearch quita caracteres de sintaxis PostgREST", () => {
    expect(sanitizeSearch("a,b(c)*%")).toBe("a b c");
  });
  it("mapSnapshotRows descarta snapshots sin alcance", () => {
    expect(
      mapSnapshotRows([
        { captured_at: "2026-11-01T00:00:00Z", eu_total_reach: 10 },
        { captured_at: "2026-11-02T00:00:00Z", eu_total_reach: null },
      ]),
    ).toEqual([{ date: "2026-11-01", eu_total_reach: 10 }]);
  });
  it("applyAdFilters traduce filtros a PostgREST", () => {
    const calls: unknown[][] = [];
    const qb = new Proxy({} as FilterBuilder, {
      get: (_t, k) => (...a: unknown[]) => {
        calls.push([k, ...a]);
        return qb;
      },
    });
    vi.useFakeTimers().setSystemTime(new Date("2026-11-05T00:00:00Z"));
    applyAdFilters(qb, {
      q: "posture",
      countries: ["ES"],
      platforms: ["meta"],
      cta: "shop_now",
      daysMin: 7,
      datePreset: "30",
    });
    vi.useRealTimers();
    expect(calls).toEqual([
      ["or", "title.ilike.*posture*,body.ilike.*posture*,advertiser.ilike.*posture*"],
      ["overlaps", "countries", ["ES"]],
      ["in", "platform", ["meta"]],
      ["ilike", "cta", "shop_now"],
      ["gte", "days_active", 7],
      ["gte", "first_seen", "2026-10-06T00:00:00.000Z"],
    ]);
  });
});

describe("applyAdFilters · niche, format y score", () => {
  function fake() {
    const calls: [string, ...unknown[]][] = [];
    const qb: FilterBuilder = new Proxy({} as FilterBuilder, {
      get: (_t, name: string) => (...args: unknown[]) => {
        calls.push([name, ...args]);
        return qb;
      },
    });
    return { qb, calls };
  }

  it("usa columnas niche/format y score_total >= min", () => {
    const { qb, calls } = fake();
    applyAdFilters(qb, { niche: "pets", format: "video", scoreMin: 40 });
    expect(calls).toContainEqual(["eq", "niche", "pets"]);
    expect(calls).toContainEqual(["eq", "format", "video"]);
    expect(calls).toContainEqual(["gte", "score_total", 40]);
  });

  it("sin filtros no llama a nada", () => {
    const { qb, calls } = fake();
    applyAdFilters(qb, {});
    expect(calls).toEqual([]);
  });
});

describe("mapAdRow · columnas niche/format", () => {
  it("las columnas ganan a raw", () => {
    const ad = mapAdRow({ ...row, niche: "pets", format: "carousel", raw: { niche: "health", format: "video" } });
    expect(ad.niche).toBe("pets");
    expect(ad.format).toBe("carousel");
  });
});
