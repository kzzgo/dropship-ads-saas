import { describe, expect, it, vi } from "vitest";
import {
  buildInstallUrl,
  completeOnboarding,
  resolveShopifyStepState,
  validateShopInput,
} from "@/lib/onboarding/shopify-step";

describe("validateShopInput", () => {
  it("completa tu-tienda a .myshopify.com", () => {
    expect(validateShopInput("Tu-Tienda")).toEqual({ ok: true, shop: "tu-tienda.myshopify.com" });
  });
  it("rechaza dominios ajenos", () => {
    expect(validateShopInput("evil.com").ok).toBe(false);
    expect(validateShopInput("").ok).toBe(false);
  });
});

describe("buildInstallUrl", () => {
  it("apunta a install con shop y retorno al onboarding", () => {
    expect(buildInstallUrl("a.myshopify.com")).toBe(
      "/api/shopify/install?shop=a.myshopify.com&next=onboarding",
    );
  });
});

describe("resolveShopifyStepState", () => {
  it("sin tienda", () => {
    expect(resolveShopifyStepState({ rows: [] })).toEqual({ kind: "none" });
    expect(resolveShopifyStepState({ rows: null })).toEqual({ kind: "none" });
  });
  it("conectada (prefiere activa)", () => {
    const rows = [
      { shop_domain: "old.myshopify.com", uninstalled_at: "2026-01-01" },
      { shop_domain: "a.myshopify.com", uninstalled_at: null },
    ];
    expect(resolveShopifyStepState({ rows })).toEqual({ kind: "connected", shop: "a.myshopify.com" });
  });
  it("desinstalada", () => {
    const rows = [{ shop_domain: "a.myshopify.com", uninstalled_at: "2026-01-01" }];
    expect(resolveShopifyStepState({ rows })).toEqual({ kind: "uninstalled", shop: "a.myshopify.com" });
  });
  it("error del callback gana sobre la fila", () => {
    const s = resolveShopifyStepState({ rows: [], errorCode: "taken" });
    expect(s.kind).toBe("error");
    expect(resolveShopifyStepState({ rows: [], errorCode: "x" }).kind).toBe("error");
  });
});

describe("completeOnboarding (saltar)", () => {
  it("llama a /api/onboarding/complete por POST", async () => {
    const f = vi.fn(async () => ({ ok: true, json: async () => ({ ok: true }) })) as unknown as typeof fetch;
    await completeOnboarding(f);
    expect(f).toHaveBeenCalledWith("/api/onboarding/complete", { method: "POST" });
  });
  it("lanza si falla", async () => {
    const f = vi.fn(async () => ({ ok: false, json: async () => ({ error: "x" }) })) as unknown as typeof fetch;
    await expect(completeOnboarding(f)).rejects.toThrow("x");
  });
});
