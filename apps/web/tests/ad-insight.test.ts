import { describe, expect, it } from "vitest";
import { getAdInsight } from "@/lib/ad-insight";

const base = { days_active: 5, variants_count: 1, score_total: 10 };

describe("getAdInsight", () => {
  it("evergreen tiene prioridad", () => {
    expect(getAdInsight({ days_active: 30, variants_count: 9, score_total: 99 })).toMatch(/^Evergreen: lleva 30 días/);
  });
  it("escalando con 5+ variantes", () => {
    expect(getAdInsight({ ...base, variants_count: 5 })).toMatch(/^Escalando: 5 variantes/);
  });
  it("top con score >= 70", () => {
    expect(getAdInsight({ ...base, score_total: 70 })).toBe("Top 70: entre los anuncios mejor puntuados.");
  });
  it("sin regla aplicable devuelve null", () => {
    expect(getAdInsight({ days_active: 29, variants_count: 4, score_total: 69 })).toBeNull();
  });
});
