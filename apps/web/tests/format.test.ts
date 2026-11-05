import { describe, expect, it } from "vitest";
import {
  daysBetween,
  formatCompact,
  formatCurrency,
  formatDate,
  formatDateRange,
  formatNumber,
  formatPercent,
} from "@/lib/format";

// Intl puede usar NBSP / NNBSP; normalizamos para comparar.
const norm = (s: string) => s.replace(/[  ]/g, " ");

describe("format", () => {
  it("formatCompact", () => {
    expect(norm(formatCompact(1234))).toBe("1,2 mil");
    expect(norm(formatCompact(3_400_000))).toBe("3,4 M");
  });
  it("formatNumber", () => {
    expect(formatNumber(1279)).toBe("1.279");
    expect(formatNumber(1_255_771)).toBe("1.255.771");
  });
  it("formatCurrency", () => {
    expect(norm(formatCurrency(1234.5))).toBe("1234,50 €");
    expect(norm(formatCurrency(10, "USD"))).toContain("10,00");
  });
  it("formatPercent", () => {
    expect(norm(formatPercent(12))).toBe("12 %");
  });
  it("formatDate", () => {
    expect(formatDate("2026-01-24")).toBe("24 ene 2026");
  });
  it("formatDateRange", () => {
    const today = new Date("2026-11-05T10:00:00Z");
    expect(formatDateRange("2026-01-24", "2026-11-05", today)).toBe("24 ene 2026 – Hoy");
    expect(formatDateRange("2026-01-24", "2026-02-10", today)).toBe("24 ene 2026 – 10 feb 2026");
  });
  it("daysBetween", () => {
    expect(daysBetween("2026-01-01", "2026-01-31")).toBe(30);
    expect(daysBetween("2026-01-31", "2026-01-01")).toBe(30);
    expect(daysBetween("2026-01-01", "2026-01-01")).toBe(0);
  });
});
