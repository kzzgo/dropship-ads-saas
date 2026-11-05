import { describe, expect, it } from "vitest";
import { parseAdFilters } from "@/lib/ads/filters";

describe("parseAdFilters", () => {
  it("vacío → todo undefined", () => {
    const f = parseAdFilters({});
    expect(Object.values(f).every((v) => v === undefined)).toBe(true);
  });

  it("valores válidos", () => {
    const f = parseAdFilters({ niche: "pets", format: "carousel", score_min: "45", q: " zapatos " });
    expect(f).toMatchObject({ niche: "pets", format: "carousel", scoreMin: 45, q: "zapatos" });
  });

  it("valores inválidos se ignoran", () => {
    const f = parseAdFilters({ niche: "cars", format: "gif", score_min: "abc", page: "-2" });
    expect(f.niche).toBeUndefined();
    expect(f.format).toBeUndefined();
    expect(f.scoreMin).toBeUndefined();
    expect(f.page).toBeUndefined();
  });

  it("score_min fuera de rango se acota a 0-100", () => {
    expect(parseAdFilters({ score_min: "250" }).scoreMin).toBe(100);
    expect(parseAdFilters({ score_min: "-10" }).scoreMin).toBeUndefined();
    expect(parseAdFilters({ score_min: "0" }).scoreMin).toBeUndefined();
    expect(parseAdFilters({ score_min: "Infinity" }).scoreMin).toBeUndefined();
  });

  it("arrays: usa el primer valor en simples y une CSV en listas", () => {
    const f = parseAdFilters({
      niche: ["home", "kids"],
      score_min: ["30", "90"],
      platforms: ["meta", "tiktok,bogus"],
      countries: ["es,fr", "xx"],
    });
    expect(f.niche).toBe("home");
    expect(f.scoreMin).toBe(30);
    expect(f.platforms).toEqual(["meta", "tiktok"]);
    expect(f.countries).toEqual(["ES", "FR"]);
  });
});
