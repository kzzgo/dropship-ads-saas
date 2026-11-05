import { describe, expect, it } from "vitest";
import { isPasswordLoginEnabled, safeNextPath } from "@/lib/password-login";

describe("isPasswordLoginEnabled", () => {
  it("visible fuera de producción", () => {
    expect(isPasswordLoginEnabled("development", undefined)).toBe(true);
  });
  it("oculto en producción salvo flag", () => {
    expect(isPasswordLoginEnabled("production", undefined)).toBe(false);
    expect(isPasswordLoginEnabled("production", "true")).toBe(true);
  });
});

describe("safeNextPath", () => {
  it("usa next interno o /ads", () => {
    expect(safeNextPath("/collections")).toBe("/collections");
    expect(safeNextPath(null)).toBe("/ads");
    expect(safeNextPath("https://evil.com")).toBe("/ads");
    expect(safeNextPath("//evil.com")).toBe("/ads");
  });
});
